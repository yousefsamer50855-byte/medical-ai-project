from flask import Flask, request, jsonify

from PIL import Image

from model import predict_image

import os


# =====================================
# CREATE FLASK APP
# =====================================

app = Flask(__name__)


# =====================================
# HEALTH CHECK
# =====================================

@app.get("/health")
def health():

    return jsonify({

        "success": True,

        "service": "Medical AI Service",

        "status": "running"

    })


# =====================================
# AI PREDICTION
# =====================================

@app.post("/predict")
def predict():

    image_path = None

    try:

        # =====================================
        # CHECK IMAGE
        # =====================================

        if "image" not in request.files:

            return jsonify({

                "success": False,

                "message": "Image is required."

            }), 400


        image = request.files["image"]


        # =====================================
        # CHECK FILENAME
        # =====================================

        if image.filename == "":

            return jsonify({

                "success": False,

                "message": "No image selected."

            }), 400


        # =====================================
        # CREATE TEMP DIRECTORY
        # =====================================

        upload_directory = "temp_uploads"

        os.makedirs(

            upload_directory,

            exist_ok=True

        )


        # =====================================
        # SAVE IMAGE
        # =====================================

        image_path = os.path.join(

            upload_directory,

            image.filename

        )


        image.save(image_path)


        # =====================================
        # RUN REAL AI MODEL
        # =====================================

        prediction = predict_image(

    Image.open(
        image_path
    )

)


        # =====================================
        # RETURN RESULT
        # =====================================

        return jsonify({

            "success": True,

            "prediction": prediction["prediction"],

            "confidence": prediction["confidence"]

        })


    except Exception as error:

        print(

            "Prediction error:",

            error

        )


        return jsonify({

            "success": False,

            "message": "AI prediction failed."

        }), 500


    finally:

        # =====================================
        # DELETE TEMPORARY IMAGE
        # =====================================

        if (

            image_path

            and os.path.exists(image_path)

        ):

            try:

                os.remove(image_path)

            except Exception:

                pass


# =====================================
# START SERVER
# =====================================

if __name__ == "__main__":

    print(
        "Starting Medical AI Service..."
    )

    app.run(

        host="0.0.0.0",

        port=8000,

        debug=True

    )