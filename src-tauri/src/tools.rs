use chrono::Local;
use serde::{Deserialize, Serialize};

/// Get current time tool - simple function
pub fn get_current_time() -> String {
    let now = Local::now();
    format!("Current time: {}", now.format("%Y-%m-%d %H:%M:%S %Z"))
}

/// Calculator tool arguments
#[derive(Debug, Serialize, Deserialize)]
pub struct CalculatorArgs {
    pub expression: String,
}

/// Simple calculator - evaluates basic arithmetic
pub fn calculate(args: CalculatorArgs) -> Result<String, String> {
    let result = evaluate_expression(&args.expression)?;
    Ok(format!("Result: {}", result))
}

fn evaluate_expression(expr: &str) -> Result<f64, String> {
    let expr = expr.trim();
    
    // Simple parser for basic arithmetic
    if let Some(pos) = expr.rfind('+') {
        let left = evaluate_expression(&expr[..pos])?;
        let right = evaluate_expression(&expr[pos + 1..])?;
        return Ok(left + right);
    }
    
    if let Some(pos) = expr.rfind('-') {
        if pos > 0 {
            let left = evaluate_expression(&expr[..pos])?;
            let right = evaluate_expression(&expr[pos + 1..])?;
            return Ok(left - right);
        }
    }
    
    if let Some(pos) = expr.rfind('*') {
        let left = evaluate_expression(&expr[..pos])?;
        let right = evaluate_expression(&expr[pos + 1..])?;
        return Ok(left * right);
    }
    
    if let Some(pos) = expr.rfind('/') {
        let left = evaluate_expression(&expr[..pos])?;
        let right = evaluate_expression(&expr[pos + 1..])?;
        if right == 0.0 {
            return Err("Division by zero".into());
        }
        return Ok(left / right);
    }
    
    expr.parse::<f64>()
        .map_err(|e| format!("Failed to parse number: {}", e))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_calculator() {
        assert_eq!(evaluate_expression("2 + 2").unwrap(), 4.0);
        assert_eq!(evaluate_expression("10 * 5").unwrap(), 50.0);
        assert_eq!(evaluate_expression("100 / 4").unwrap(), 25.0);
        assert_eq!(evaluate_expression("10 - 3").unwrap(), 7.0);
    }
}
