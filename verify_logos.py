from PIL import Image
import os

# The new images have been provided. We need to create optimized versions
# for both login and sidebar use cases.

# For now, let's verify the current files exist
public_path = 'public'
login_logo = os.path.join(public_path, 'for-login-logo.png')
sidebar_logo = os.path.join(public_path, 'for-sidebar-logo.png')

if os.path.exists(login_logo):
    img = Image.open(login_logo)
    print(f"✓ for-login-logo.png exists: {img.width}x{img.height}")
else:
    print("✗ for-login-logo.png not found")

if os.path.exists(sidebar_logo):
    img = Image.open(sidebar_logo)
    print(f"✓ for-sidebar-logo.png exists: {img.width}x{img.height}")
else:
    print("✗ for-sidebar-logo.png not found")

# List all logo-related files
print("\nAll logo files in public directory:")
for file in sorted(os.listdir(public_path)):
    if 'logo' in file.lower() or 'logo' in file.lower():
        print(f"  - {file}")
