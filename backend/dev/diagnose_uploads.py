#!/usr/bin/env python
"""Diagnostic script to check upload status in MongoDB and filesystem"""

import os
import sys

# Ensure the parent `backend` directory is on sys.path
CURRENT_DIR = os.path.dirname(__file__)
BACKEND_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..'))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from db import db

UPLOAD_FOLDER = os.path.join(os.path.dirname(BACKEND_DIR), 'uploads')

try:
    print("=" * 70)
    print("UPLOAD DIAGNOSTICS")
    print("=" * 70)
    
    print(f"\n1. UPLOAD FOLDER")
    print(f"   Expected path: {UPLOAD_FOLDER}")
    print(f"   Exists: {os.path.exists(UPLOAD_FOLDER)}")
    
    if os.path.exists(UPLOAD_FOLDER):
        # List contents
        for root, dirs, files in os.walk(UPLOAD_FOLDER):
            level = root.replace(UPLOAD_FOLDER, '').count(os.sep)
            indent = ' ' * 2 * (level + 1)
            print(f"{indent}{os.path.basename(root)}/")
            subindent = ' ' * 2 * (level + 2)
            for file in files:
                file_path = os.path.join(root, file)
                file_size = os.path.getsize(file_path)
                print(f"{subindent}{file} ({file_size} bytes)")
    
    print(f"\n2. PROGRESS ENTRIES IN DATABASE")
    project_files_collection = db['project_files']
    progress_entries = list(project_files_collection.find({'type': 'progress_entry'}))
    
    print(f"   Total progress entries: {len(progress_entries)}")
    
    for idx, entry in enumerate(progress_entries):
        print(f"\n   Entry {idx + 1}: {entry.get('progress_title', 'N/A')}")
        print(f"   - _id: {entry['_id']}")
        print(f"   - project_id: {entry.get('project_id')}")
        print(f"   - photo_metadata: {entry.get('photo_metadata', [])}")
        
        photos = entry.get('photo_metadata', [])
        if photos:
            for photo_idx, photo in enumerate(photos):
                print(f"     Photo {photo_idx}:")
                print(f"       - original_name: {photo.get('original_name')}")
                print(f"       - storage_path: {photo.get('storage_path')}")
                print(f"       - file_type: {photo.get('file_type')}")
                print(f"       - size: {photo.get('size')}")
                
                # Check if file exists
                storage_path = photo.get('storage_path')
                if storage_path:
                    if storage_path.startswith('/uploads/'):
                        relative_path = storage_path[9:]  # len('/uploads/') = 9
                        disk_path = os.path.join(UPLOAD_FOLDER, relative_path)
                    elif storage_path.startswith('/'):
                        disk_path = os.path.join(UPLOAD_FOLDER, storage_path.lstrip('/'))
                    else:
                        disk_path = storage_path
                    exists = os.path.exists(disk_path)
                    print(f"       - disk_path: {disk_path}")
                    print(f"       - file_exists: {exists}")
    
    print(f"\n3. FILES IN DATABASE")
    files = list(project_files_collection.find({'type': 'file'}))
    print(f"   Total files: {len(files)}")
    
    for idx, file in enumerate(files):
        print(f"\n   File {idx + 1}: {file.get('name', 'N/A')}")
        print(f"   - _id: {file['_id']}")
        print(f"   - storage_path: {file.get('storage_path')}")
        
        # Check if file exists
        storage_path = file.get('storage_path')
        if storage_path:
            if storage_path.startswith('/uploads/'):
                relative_path = storage_path[9:]  # len('/uploads/') = 9
                disk_path = os.path.join(UPLOAD_FOLDER, relative_path)
            elif storage_path.startswith('/'):
                disk_path = os.path.join(UPLOAD_FOLDER, storage_path.lstrip('/'))
            else:
                disk_path = storage_path
            exists = os.path.exists(disk_path)
            print(f"   - disk_path: {disk_path}")
            print(f"   - file_exists: {exists}")
    
    print("\n" + "=" * 70)

except Exception as e:
    print(f"✗ Error: {e}")
    import traceback
    traceback.print_exc()
