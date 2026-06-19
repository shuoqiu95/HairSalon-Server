import paramiko
import os
import tarfile
import io

HOST = '8.136.207.131'
USER = 'root'
PASS = 'Shuoqiu9512.'
REMOTE_DIR = '/opt/hairsalon-server'
LOCAL_DIR = r'C:\Users\Administrator\workspace\HairSalon-Server'

EXCLUDE_DIRS = {'node_modules', '.vite', '.git', '__pycache__'}
EXCLUDE_FILES = {'.env', '.env.production', 'deploy_check.py', 'deploy.py', 'package-lock.json'}

def should_include(filepath):
    parts = filepath.replace('\\', '/').split('/')
    for p in parts:
        if p in EXCLUDE_DIRS:
            return False
    basename = os.path.basename(filepath)
    if basename in EXCLUDE_FILES:
        return False
    return True

print("Creating tar archive...")
buf = io.BytesIO()
with tarfile.open(fileobj=buf, mode='w:gz') as tar:
    for root, dirs, files in os.walk(LOCAL_DIR):
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        for f in files:
            if f in EXCLUDE_FILES:
                continue
            fullpath = os.path.join(root, f)
            arcname = os.path.relpath(fullpath, LOCAL_DIR).replace('\\', '/')
            tar.add(fullpath, arcname=arcname)
    print(f"Archive size: {buf.tell() / 1024 / 1024:.1f} MB")

buf.seek(0)
data = buf.read()

print("Connecting to server...")
ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(HOST, username=USER, password=PASS, timeout=15)

sftp = ssh.open_sftp()

print("Uploading project...")
remote_tar = '/tmp/hairsalon-server.tar.gz'
with sftp.open(remote_tar, 'wb') as f:
    f.write(data)
print(f"Uploaded {len(data) / 1024 / 1024:.1f} MB")

print("Extracting on server...")
cmds = [
    f'mkdir -p {REMOTE_DIR}',
    f'rm -rf {REMOTE_DIR}/*',
    f'tar -xzf {remote_tar} -C {REMOTE_DIR}',
    f'rm {remote_tar}',
    f'ls -la {REMOTE_DIR}/',
]
for cmd in cmds:
    stdin, stdout, stderr = ssh.exec_command(cmd)
    out = stdout.read().decode().strip()
    err = stderr.read().decode().strip()
    if out:
        print(out)
    if err and 'Removing leading' not in err:
        print(f'  stderr: {err}')

print("\nProject uploaded successfully!")
ssh.close()