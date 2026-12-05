use crate::error::JournalError;
use crate::journal::types::{BootInfo, JournalEntry};
use serde_json::Value;

/// Parse a JSON line from journalctl output into a JournalEntry.
pub fn parse_entry(json_line: &str) -> Result<JournalEntry, JournalError> {
    let value: Value =
        serde_json::from_str(json_line).map_err(|e| JournalError::ParseError(e.to_string()))?;

    Ok(JournalEntry {
        cursor: get_string(&value, "__CURSOR").unwrap_or_default(),
        realtime_timestamp: get_timestamp(&value, "__REALTIME_TIMESTAMP"),
        monotonic_timestamp: get_optional_timestamp(&value, "__MONOTONIC_TIMESTAMP"),
        boot_id: get_string(&value, "_BOOT_ID").unwrap_or_default(),
        message: get_string(&value, "MESSAGE").unwrap_or_default(),
        priority: get_priority(&value),
        syslog_identifier: get_string(&value, "SYSLOG_IDENTIFIER"),
        systemd_unit: get_string(&value, "_SYSTEMD_UNIT"),
        pid: get_u32(&value, "_PID"),
        uid: get_u32(&value, "_UID"),
        gid: get_u32(&value, "_GID"),
        exe: get_string(&value, "_EXE"),
        cmdline: get_string(&value, "_CMDLINE"),
        hostname: get_string(&value, "_HOSTNAME"),
        comm: get_string(&value, "_COMM"),
    })
}

/// Extract a string value from a JSON object.
/// Handles both regular strings and byte arrays (which journalctl sometimes returns).
pub fn get_string(value: &Value, key: &str) -> Option<String> {
    value.get(key).and_then(value_to_string)
}

/// Convert a journal JSON field value to a string.
///
/// journalctl emits a field as a byte array when it contains non-printable or
/// non-UTF-8 data, and as an array of values when the field occurs more than
/// once in the same entry. Byte arrays are decoded lossily (so invalid UTF-8
/// doesn't wipe the whole message) and for repeated fields the first value is used.
fn value_to_string(v: &Value) -> Option<String> {
    if let Some(s) = v.as_str() {
        return Some(s.to_string());
    }
    let arr = v.as_array()?;
    if !arr.is_empty() && arr.iter().all(|x| x.as_u64().is_some_and(|n| n <= 255)) {
        let bytes: Vec<u8> = arr.iter().filter_map(|x| x.as_u64().map(|n| n as u8)).collect();
        return Some(String::from_utf8_lossy(&bytes).into_owned());
    }
    arr.iter().find_map(|item| {
        if item.is_string() || item.is_array() {
            value_to_string(item)
        } else {
            None
        }
    })
}

/// Extract a timestamp value from a JSON object, defaulting to 0 if not present.
/// Handles both string and integer representations.
pub fn get_timestamp(value: &Value, key: &str) -> i64 {
    value
        .get(key)
        .and_then(|v| {
            if let Some(s) = v.as_str() {
                s.parse::<i64>().ok()
            } else {
                v.as_i64()
            }
        })
        .unwrap_or(0)
}

/// Extract an optional timestamp value from a JSON object.
/// Handles both string and integer representations.
pub fn get_optional_timestamp(value: &Value, key: &str) -> Option<i64> {
    value.get(key).and_then(|v| {
        if let Some(s) = v.as_str() {
            s.parse::<i64>().ok()
        } else {
            v.as_i64()
        }
    })
}

/// Extract the priority value from a JSON object, defaulting to 6 (info) if not present.
/// Handles both string and integer representations.
pub fn get_priority(value: &Value) -> u8 {
    value
        .get("PRIORITY")
        .and_then(|v| {
            if let Some(s) = v.as_str() {
                s.parse::<u8>().ok()
            } else {
                v.as_u64().map(|n| n as u8)
            }
        })
        .unwrap_or(6) // Default to info
}

/// Apply filters that journalctl cannot represent exactly.
///
/// Unitless records are retained unless a positive unit filter excluded them upstream.
pub fn matches_post_filters(
    excluded_units: &[String],
    priorities: &[u8],
    unit: Option<&str>,
    priority: u8,
) -> bool {
    !unit.is_some_and(|unit| excluded_units.iter().any(|excluded| excluded == unit))
        && (priorities.is_empty() || priorities.contains(&priority))
}

/// Extract an optional u32 value from a JSON object.
/// Handles both string and integer representations.
pub fn get_u32(value: &Value, key: &str) -> Option<u32> {
    value.get(key).and_then(|v| {
        if let Some(s) = v.as_str() {
            s.parse::<u32>().ok()
        } else {
            v.as_u64().map(|n| n as u32)
        }
    })
}

/// Parse `journalctl --list-boots` output.
///
/// Newer systemd versions print a header row ("IDX BOOT ID FIRST ENTRY ...");
/// that and any other line whose first column is not a numeric offset followed
/// by a 32-hex-digit boot ID is skipped.
pub fn parse_list_boots(output: &str) -> Vec<BootInfo> {
    output
        .lines()
        .filter_map(|line| {
            let mut parts = line.split_whitespace();
            let offset = parts.next()?.parse::<i32>().ok()?;
            let boot_id = parts.next()?;
            if boot_id.len() != 32 || !boot_id.chars().all(|c| c.is_ascii_hexdigit()) {
                return None;
            }
            Some(BootInfo {
                boot_id: boot_id.to_string(),
                boot_offset: offset,
                first_entry: None,
                last_entry: None,
            })
        })
        .collect()
}

/// Reject non-positive statistics bucket sizes (they would divide by zero).
pub fn validate_granularity(granularity_ms: i64) -> Result<i64, JournalError> {
    if granularity_ms <= 0 {
        return Err(JournalError::ExecutionError(format!(
            "Invalid statistics granularity: {granularity_ms} ms (must be > 0)"
        )));
    }
    Ok(granularity_ms)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn test_get_string_from_string() {
        let value = json!({"MESSAGE": "Hello, World!"});
        assert_eq!(get_string(&value, "MESSAGE"), Some("Hello, World!".to_string()));
    }

    #[test]
    fn test_get_string_from_byte_array() {
        let value = json!({"MESSAGE": [72, 101, 108, 108, 111]});
        assert_eq!(get_string(&value, "MESSAGE"), Some("Hello".to_string()));
    }

    #[test]
    fn test_get_string_missing_key() {
        let value = json!({});
        assert_eq!(get_string(&value, "MESSAGE"), None);
    }

    #[test]
    fn test_get_timestamp_from_string() {
        let value = json!({"__REALTIME_TIMESTAMP": "1704067200000000"});
        assert_eq!(get_timestamp(&value, "__REALTIME_TIMESTAMP"), 1704067200000000);
    }

    #[test]
    fn test_get_timestamp_from_integer() {
        let value = json!({"__REALTIME_TIMESTAMP": 1704067200000000_i64});
        assert_eq!(get_timestamp(&value, "__REALTIME_TIMESTAMP"), 1704067200000000);
    }

    #[test]
    fn test_get_timestamp_missing_defaults_to_zero() {
        let value = json!({});
        assert_eq!(get_timestamp(&value, "__REALTIME_TIMESTAMP"), 0);
    }

    #[test]
    fn test_get_optional_timestamp_present() {
        let value = json!({"__MONOTONIC_TIMESTAMP": "12345"});
        assert_eq!(get_optional_timestamp(&value, "__MONOTONIC_TIMESTAMP"), Some(12345));
    }

    #[test]
    fn test_get_optional_timestamp_missing() {
        let value = json!({});
        assert_eq!(get_optional_timestamp(&value, "__MONOTONIC_TIMESTAMP"), None);
    }

    #[test]
    fn test_get_priority_from_string() {
        let value = json!({"PRIORITY": "3"});
        assert_eq!(get_priority(&value), 3);
    }

    #[test]
    fn test_get_priority_from_integer() {
        let value = json!({"PRIORITY": 4});
        assert_eq!(get_priority(&value), 4);
    }

    #[test]
    fn test_get_priority_missing_defaults_to_info() {
        let value = json!({});
        assert_eq!(get_priority(&value), 6);
    }

    #[test]
    fn test_get_u32_from_string() {
        let value = json!({"_PID": "1234"});
        assert_eq!(get_u32(&value, "_PID"), Some(1234));
    }

    #[test]
    fn test_get_u32_from_integer() {
        let value = json!({"_PID": 5678});
        assert_eq!(get_u32(&value, "_PID"), Some(5678));
    }

    #[test]
    fn test_get_u32_missing() {
        let value = json!({});
        assert_eq!(get_u32(&value, "_PID"), None);
    }

    #[test]
    fn test_parse_entry_minimal() {
        let json_line = r#"{"__CURSOR":"s=abc123","__REALTIME_TIMESTAMP":"1704067200000000","_BOOT_ID":"boot-1","MESSAGE":"Test message"}"#;
        let entry = parse_entry(json_line).unwrap();

        assert_eq!(entry.cursor, "s=abc123");
        assert_eq!(entry.realtime_timestamp, 1704067200000000);
        assert_eq!(entry.boot_id, "boot-1");
        assert_eq!(entry.message, "Test message");
        assert_eq!(entry.priority, 6); // Default
    }

    #[test]
    fn test_parse_entry_full() {
        let json_line = r#"{
            "__CURSOR": "s=abc123",
            "__REALTIME_TIMESTAMP": "1704067200000000",
            "__MONOTONIC_TIMESTAMP": "12345",
            "_BOOT_ID": "boot-1",
            "MESSAGE": "Test message",
            "PRIORITY": "3",
            "SYSLOG_IDENTIFIER": "myapp",
            "_SYSTEMD_UNIT": "myapp.service",
            "_PID": "1234",
            "_UID": "1000",
            "_GID": "1000",
            "_EXE": "/usr/bin/myapp",
            "_CMDLINE": "/usr/bin/myapp --daemon",
            "_HOSTNAME": "server1",
            "_COMM": "myapp"
        }"#;
        let entry = parse_entry(json_line).unwrap();

        assert_eq!(entry.cursor, "s=abc123");
        assert_eq!(entry.realtime_timestamp, 1704067200000000);
        assert_eq!(entry.monotonic_timestamp, Some(12345));
        assert_eq!(entry.boot_id, "boot-1");
        assert_eq!(entry.message, "Test message");
        assert_eq!(entry.priority, 3);
        assert_eq!(entry.syslog_identifier, Some("myapp".to_string()));
        assert_eq!(entry.systemd_unit, Some("myapp.service".to_string()));
        assert_eq!(entry.pid, Some(1234));
        assert_eq!(entry.uid, Some(1000));
        assert_eq!(entry.gid, Some(1000));
        assert_eq!(entry.exe, Some("/usr/bin/myapp".to_string()));
        assert_eq!(entry.cmdline, Some("/usr/bin/myapp --daemon".to_string()));
        assert_eq!(entry.hostname, Some("server1".to_string()));
        assert_eq!(entry.comm, Some("myapp".to_string()));
    }

    #[test]
    fn test_parse_entry_invalid_json() {
        let result = parse_entry("not valid json");
        assert!(result.is_err());
        if let Err(JournalError::ParseError(_)) = result {
            // Expected error type
        } else {
            panic!("Expected ParseError");
        }
    }

    #[test]
    fn test_parse_entry_with_byte_array_message() {
        let json_line = r#"{"__CURSOR":"s=abc123","__REALTIME_TIMESTAMP":"1704067200000000","_BOOT_ID":"boot-1","MESSAGE":[72,101,108,108,111]}"#;
        let entry = parse_entry(json_line).unwrap();
        assert_eq!(entry.message, "Hello");
    }

    #[test]
    fn matches_post_filters_preserves_unitless_records_and_exact_priorities() {
        let excluded = vec!["skip.service".to_string()];
        assert!(matches_post_filters(&excluded, &[3, 6], None, 3));
        assert!(!matches_post_filters(
            &excluded,
            &[3, 6],
            Some("skip.service"),
            3,
        ));
        assert!(!matches_post_filters(
            &excluded,
            &[3, 6],
            Some("keep.service"),
            4,
        ));
        assert!(matches_post_filters(&excluded, &[], Some("keep.service"), 4));
    }

    #[test]
    fn test_get_string_from_invalid_utf8_byte_array_is_lossy() {
        // "bad \xff byte" - journalctl uses a byte array exactly because of the 0xff.
        let value = json!({"MESSAGE": [98, 97, 100, 32, 255, 32, 98, 121, 116, 101]});
        assert_eq!(get_string(&value, "MESSAGE"), Some("bad \u{fffd} byte".to_string()));
    }

    #[test]
    fn test_get_string_from_repeated_field_takes_first_value() {
        let value = json!({"MESSAGE": ["first", "second"]});
        assert_eq!(get_string(&value, "MESSAGE"), Some("first".to_string()));
        let value = json!({"MESSAGE": [[104, 105], "second"]});
        assert_eq!(get_string(&value, "MESSAGE"), Some("hi".to_string()));
    }

    #[test]
    fn test_parse_list_boots_skips_header() {
        let output = "IDX BOOT ID                          FIRST ENTRY                 LAST ENTRY\n\
 -1 0123456789abcdef0123456789abcdef Thu 2024-01-01 10:00:00 UTC Thu 2024-01-01 18:00:00 UTC\n\
  0 fedcba9876543210fedcba9876543210 Fri 2024-01-02 09:00:00 UTC Fri 2024-01-02 12:00:00 UTC\n\n";
        let boots = parse_list_boots(output);
        assert_eq!(boots.len(), 2);
        assert_eq!(boots[0].boot_offset, -1);
        assert_eq!(boots[0].boot_id, "0123456789abcdef0123456789abcdef");
        assert_eq!(boots[1].boot_offset, 0);
        assert!(boots.iter().all(|b| b.boot_id != "BOOT"));
    }

    #[test]
    fn test_validate_granularity_rejects_non_positive() {
        assert!(validate_granularity(0).is_err());
        assert!(validate_granularity(-1000).is_err());
        assert_eq!(validate_granularity(60_000).unwrap(), 60_000);
    }
}
