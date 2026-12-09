
from flask import Flask, render_template
from config import Config
from extensions import db

app = Flask(__name__)

# Load application configuration
app.config.from_object(Config)

# Initialize MySQL database
db.init_app(app)

# Import database model
from models.transcription import Transcription

# Import and register transcription routes
from routes.transcription_routes import transcription_bp
app.register_blueprint(transcription_bp)


# Dashboard route
@app.route("/")
def home():
    return render_template("dashboard.html")


# Start Flask application
if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
