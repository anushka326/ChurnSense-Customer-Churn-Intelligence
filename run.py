import os
import sys
import subprocess
import time

def run_platform():
    # Resolve absolute paths
    project_root = os.path.dirname(os.path.abspath(__file__))
    python_exe = os.path.join(project_root, '.venv', 'Scripts', 'python.exe')
    if not os.path.exists(python_exe):
        python_exe = 'python'

    print("[ChurnSense] Starting ChurnSense Platform...")

    # 1. Start FastAPI Backend
    print("[ChurnSense] Starting FastAPI backend on http://127.0.0.1:8000...")
    backend_cmd = [
        python_exe,
        '-m',
        'uvicorn',
        'backend.main:app',
        '--host',
        '127.0.0.1',
        '--port',
        '8000'
    ]
    backend_process = subprocess.Popen(
        backend_cmd,
        cwd=project_root,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1
    )

    # Give backend a moment to bind to the port
    time.sleep(2)

    # 2. Start React Vite Frontend
    print("[ChurnSense] Starting React frontend on http://localhost:5173...")
    frontend_process = subprocess.Popen(
        ['npm.cmd', 'run', 'dev'],
        cwd=os.path.join(project_root, 'frontend'),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1
    )

    # Flag to keep track of execution state
    running = True

    print("\n[ChurnSense] Platform Active. Press Ctrl+C to terminate both servers.\n")

    try:
        while running:
            # Poll status of processes
            if backend_process.poll() is not None:
                print("[Backend] Server stopped unexpectedly.")
                break
            if frontend_process.poll() is not None:
                print("[Frontend] Vite stopped unexpectedly.")
                break
            
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("\n[ChurnSense] Stopping ChurnSense servers...")
    finally:
        # Graceful shutdown of child processes
        for proc, name in [(backend_process, "Backend"), (frontend_process, "Frontend")]:
            if proc.poll() is None:
                print(f"Terminating {name}...")
                proc.terminate()
                try:
                    proc.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    proc.kill()
        print("[ChurnSense] Shutdown complete.")

if __name__ == '__main__':
    run_platform()
