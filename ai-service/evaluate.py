import os

import torch
import torch.nn as nn

from torchvision import datasets, models, transforms
from torch.utils.data import DataLoader

from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score
)


# ============================================================
# 1. PATHS
# ============================================================

TEST_DIR = r"C:\Users\jo X\Desktop\medical-ai-dataset\raw\brain-tumor-mri\Testing"

MODEL_PATH = r"C:\Users\jo X\Desktop\medical-ai-project\ai-service\models\brain_tumor_resnet18.pth"


# ============================================================
# 2. SETTINGS
# ============================================================

IMAGE_SIZE = 224

BATCH_SIZE = 32


# ============================================================
# 3. DEVICE
# ============================================================

if torch.cuda.is_available():

    DEVICE = torch.device("cuda")

else:

    DEVICE = torch.device("cpu")


print()
print("=" * 60)
print("MEDICAL AI MODEL EVALUATION")
print("=" * 60)

print(
    "Device:",
    DEVICE
)


# ============================================================
# 4. TRANSFORMS
# ============================================================

test_transforms = transforms.Compose([

    transforms.Resize(
        (IMAGE_SIZE, IMAGE_SIZE)
    ),

    transforms.ToTensor(),

    transforms.Normalize(

        mean=[
            0.485,
            0.456,
            0.406
        ],

        std=[
            0.229,
            0.224,
            0.225
        ]

    )

])


# ============================================================
# 5. LOAD TEST DATASET
# ============================================================

print()
print("Loading test dataset...")


test_dataset = datasets.ImageFolder(

    TEST_DIR,

    transform=test_transforms

)


test_loader = DataLoader(

    test_dataset,

    batch_size=BATCH_SIZE,

    shuffle=False,

    num_workers=0

)


print(
    "Test images:",
    len(test_dataset)
)

print(
    "Classes:",
    test_dataset.classes
)

print(
    "Class mapping:",
    test_dataset.class_to_idx
)


# ============================================================
# 6. CREATE MODEL
# ============================================================

print()
print("Loading ResNet18...")


model = models.resnet18(
    weights=None
)


number_of_features = model.fc.in_features


model.fc = nn.Linear(

    number_of_features,

    4

)


# ============================================================
# 7. LOAD TRAINED WEIGHTS
# ============================================================

checkpoint = torch.load(

    MODEL_PATH,

    map_location=DEVICE

)


model.load_state_dict(

    checkpoint[
        "model_state_dict"
    ]

)


model = model.to(DEVICE)


model.eval()


print(
    "Model loaded successfully."
)


# ============================================================
# 8. PREDICTIONS
# ============================================================

all_predictions = []

all_labels = []


print()
print("Running predictions...")


with torch.no_grad():

    for images, labels in test_loader:

        images = images.to(
            DEVICE
        )

        outputs = model(
            images
        )


        _, predictions = torch.max(

            outputs,

            1

        )


        all_predictions.extend(

            predictions.cpu().numpy()

        )


        all_labels.extend(

            labels.numpy()

        )


# ============================================================
# 9. ACCURACY
# ============================================================

accuracy = accuracy_score(

    all_labels,

    all_predictions

)


print()
print("=" * 60)

print(
    f"TEST ACCURACY: {accuracy * 100:.2f}%"
)

print("=" * 60)


# ============================================================
# 10. CLASSIFICATION REPORT
# ============================================================

print()
print("CLASSIFICATION REPORT")
print("=" * 60)


print(

    classification_report(

        all_labels,

        all_predictions,

        target_names=test_dataset.classes,

        digits=4

    )

)


# ============================================================
# 11. CONFUSION MATRIX
# ============================================================

print()
print("CONFUSION MATRIX")
print("=" * 60)


matrix = confusion_matrix(

    all_labels,

    all_predictions

)


print()

print(matrix)


print()
print("=" * 60)

print("EVALUATION COMPLETED")

print("=" * 60)