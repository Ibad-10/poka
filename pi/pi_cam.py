"""Run on the Raspberry Pi: streams the USB webcam as MJPEG at http://<pi-ip>:8081/stream.
Setup on the Pi:  sudo apt install -y python3-opencv   then   python3 pi_cam.py"""
import cv2, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

cap = cv2.VideoCapture(0)
cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640); cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
latest = {"jpg": None}

def grab():
    while True:
        ok, f = cap.read()
        if ok:
            latest["jpg"] = cv2.imencode(".jpg", f, [cv2.IMWRITE_JPEG_QUALITY, 80])[1].tobytes()
        else:
            time.sleep(0.2)

class H(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "multipart/x-mixed-replace; boundary=f")
        self.end_headers()
        while True:
            if latest["jpg"]:
                self.wfile.write(b"--f\r\nContent-Type: image/jpeg\r\n\r\n" + latest["jpg"] + b"\r\n")
            time.sleep(0.1)

threading.Thread(target=grab, daemon=True).start()
print("Hal's eyes streaming on :8081/stream")
ThreadingHTTPServer(("0.0.0.0", 8081), H).serve_forever()
