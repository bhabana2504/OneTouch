import os
import sys
import webbrowser
import time
import threading

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(script_dir, "backend")
    
    sys.path.insert(0, backend_dir)
    os.chdir(backend_dir)
    
    import uvicorn
    
    print("=" * 60)
    print("  OneTouch Servicing Portal (American Express)")
    print("  Server running at: http://localhost:8001")
    print("=" * 60)
    
    def open_browser():
        time.sleep(1.2)
        webbrowser.open("http://localhost:8001")
        
    threading.Thread(target=open_browser, daemon=True).start()
    
    uvicorn.run("main:app", host="127.0.0.1", port=8001, reload=False)

if __name__ == "__main__":
    main()
