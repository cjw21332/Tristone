#!/usr/bin/env python3
"""
Tristone Email Service Verification Script
Tests all email functionality to ensure proper setup
"""

import requests
import sys
import time
from datetime import datetime

# Configuration
EMAIL_SERVER_URL = "http://localhost:5000"
FLASK_SERVER_URL = "http://localhost:5001"
TIMEOUT = 5

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

def print_header(text):
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'=' * 50}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.BLUE}{text}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'=' * 50}{Colors.RESET}\n")

def print_success(text):
    print(f"{Colors.GREEN}✓ {text}{Colors.RESET}")

def print_error(text):
    print(f"{Colors.RED}✗ {text}{Colors.RESET}")

def print_warning(text):
    print(f"{Colors.YELLOW}⚠ {text}{Colors.RESET}")

def print_info(text):
    print(f"{Colors.BLUE}ℹ {text}{Colors.RESET}")

def test_email_server_health():
    """Test if email server is running and healthy"""
    print_info("Testing Email Server Health...")
    try:
        response = requests.get(f"{EMAIL_SERVER_URL}/health", timeout=TIMEOUT)
        if response.status_code == 200:
            data = response.json()
            print_success(f"Email server is running on {EMAIL_SERVER_URL}")
            print_info(f"  Service: {data.get('service')}")
            print_info(f"  Status: {data.get('status')}")
            return True
        else:
            print_error(f"Email server returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print_error(f"Could not connect to Email Server at {EMAIL_SERVER_URL}")
        print_warning("Make sure to run: npm run email-server")
        return False
    except Exception as e:
        print_error(f"Error testing email server: {str(e)}")
        return False

def test_flask_health():
    """Test if Flask server is running and healthy"""
    print_info("Testing Flask Backend Health...")
    try:
        response = requests.get(f"{FLASK_SERVER_URL}/api/health", timeout=TIMEOUT)
        if response.status_code == 200:
            data = response.json()
            print_success(f"Flask server is running on {FLASK_SERVER_URL}")
            print_info(f"  Status: {data.get('status')}")
            return True
        else:
            print_error(f"Flask server returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print_error(f"Could not connect to Flask Server at {FLASK_SERVER_URL}")
        print_warning("Make sure to run: cd backend && python app.py")
        return False
    except Exception as e:
        print_error(f"Error testing Flask server: {str(e)}")
        return False

def test_send_reply_email():
    """Test sending a reply email"""
    print_info("Testing Reply Email Endpoint...")
    try:
        payload = {
            "recipientEmail": "test@example.com",
            "recipientName": "Test User",
            "messageBody": "Thank you for your inquiry about our construction services.",
            "serviceType": "Residential Construction"
        }
        response = requests.post(
            f"{EMAIL_SERVER_URL}/api/email/send-reply",
            json=payload,
            timeout=TIMEOUT
        )
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print_success(f"Reply email endpoint working")
                print_info(f"  Message: {data.get('message')}")
                return True
            else:
                print_error(f"Email endpoint returned error: {data.get('message')}")
                return False
        else:
            print_error(f"Email endpoint returned status {response.status_code}")
            print_info(f"  Response: {response.text}")
            return False
    except Exception as e:
        print_error(f"Error testing reply email: {str(e)}")
        return False

def test_send_otp_email():
    """Test sending an OTP email"""
    print_info("Testing OTP Email Endpoint...")
    try:
        payload = {
            "recipientEmail": "test@example.com",
            "otpCode": "123456"
        }
        response = requests.post(
            f"{EMAIL_SERVER_URL}/api/email/send-otp",
            json=payload,
            timeout=TIMEOUT
        )
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print_success(f"OTP email endpoint working")
                print_info(f"  Message: {data.get('message')}")
                return True
            else:
                print_error(f"OTP endpoint returned error: {data.get('message')}")
                return False
        else:
            print_error(f"OTP endpoint returned status {response.status_code}")
            print_info(f"  Response: {response.text}")
            return False
    except Exception as e:
        print_error(f"Error testing OTP email: {str(e)}")
        return False

def test_email_config():
    """Test email configuration verification"""
    print_info("Testing Email Configuration Verification...")
    try:
        response = requests.get(
            f"{EMAIL_SERVER_URL}/api/email/verify-config",
            timeout=TIMEOUT
        )
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print_success(f"Email configuration is valid")
                print_info(f"  Message: {data.get('message')}")
                return True
            else:
                print_warning(f"Email configuration issue: {data.get('message')}")
                return False
        else:
            print_error(f"Config verification returned status {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Error verifying email config: {str(e)}")
        return False

def main():
    print_header("TRISTONE EMAIL SERVICE VERIFICATION")
    print_info(f"Timestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print_info(f"Email Server: {EMAIL_SERVER_URL}")
    print_info(f"Flask Server: {FLASK_SERVER_URL}")
    
    results = {
        "Email Server Health": False,
        "Flask Backend Health": False,
        "Reply Email Endpoint": False,
        "OTP Email Endpoint": False,
        "Email Configuration": False
    }
    
    # Run tests
    print_header("RUNNING TESTS")
    
    results["Email Server Health"] = test_email_server_health()
    print()
    
    results["Flask Backend Health"] = test_flask_health()
    print()
    
    if results["Email Server Health"]:
        results["Reply Email Endpoint"] = test_send_reply_email()
        print()
        
        results["OTP Email Endpoint"] = test_send_otp_email()
        print()
        
        results["Email Configuration"] = test_email_config()
        print()
    
    # Summary
    print_header("TEST SUMMARY")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test, result in results.items():
        status = "PASS" if result else "FAIL"
        color = Colors.GREEN if result else Colors.RED
        print(f"{color}[{status}]{Colors.RESET} {test}")
    
    print()
    print_info(f"Results: {passed}/{total} tests passed")
    
    if passed == total:
        print_success("All tests passed! Your email service is ready to go.")
        return 0
    elif passed > 0:
        print_warning(f"Some tests failed. Please check the errors above.")
        return 1
    else:
        print_error("Critical errors detected. Check server status and configuration.")
        return 2

if __name__ == "__main__":
    sys.exit(main())
