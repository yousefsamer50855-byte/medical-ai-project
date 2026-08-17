import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image


MODEL_PATH = r"C:\Users\jo X\Desktop\medical-ai-project\ai-service\models\brain_tumor_resnet18.pth"

DEVICE = torch.device("cpu")

CLASS_NAMES = [
    "glioma",
    "meningioma",
    "notumor",
    "pituitary"
]

transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


print("Loading Brain Tumor Model...")


model = models.resnet18(weights=None)

number_of_features = model.fc.in_features

model.fc = nn.Linear(
    number_of_features,
    4
)


checkpoint = torch.load(
    MODEL_PATH,
    map_location=DEVICE
)


model.load_state_dict(
    checkpoint["model_state_dict"]
)

model = model.to(DEVICE)

model.eval()


print("Brain Tumor Model loaded successfully!")


def predict_image(image):

    image = image.convert("RGB")

    image_tensor = transform(image)

    image_tensor = image_tensor.unsqueeze(0)

    image_tensor = image_tensor.to(DEVICE)


    with torch.no_grad():

        outputs = model(image_tensor)

        probabilities = torch.softmax(
            outputs,
            dim=1
        )

        confidence, predicted_class = torch.max(
            probabilities,
            dim=1
        )


    predicted_class = predicted_class.item()

    confidence = confidence.item()


    return {
        "prediction": CLASS_NAMES[predicted_class],
        "confidence": round(
            confidence * 100,
            2
        )
    }