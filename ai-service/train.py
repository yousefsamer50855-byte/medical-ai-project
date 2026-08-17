import os
import copy

import torch
import torch.nn as nn
import torch.optim as optim

from torchvision import datasets, models, transforms
from torch.utils.data import DataLoader


# ============================================================
# 1. CONFIGURATION
# ============================================================

TRAIN_DIR = r"C:\Users\jo X\Desktop\medical-ai-dataset\processed\train"

VALIDATION_DIR = r"C:\Users\jo X\Desktop\medical-ai-dataset\processed\validation"

MODEL_DIR = r"C:\Users\jo X\Desktop\medical-ai-project\ai-service\models"


# ============================================================
# 2. TRAINING SETTINGS
# ============================================================

IMAGE_SIZE = 224

BATCH_SIZE = 32

NUM_EPOCHS = 10

LEARNING_RATE = 0.0001


# ============================================================
# 3. DEVICE
# ============================================================

if torch.cuda.is_available():

    DEVICE = torch.device("cuda")

    print("Using NVIDIA GPU")

else:

    DEVICE = torch.device("cpu")

    print("Using CPU")


print("Device:", DEVICE)


# ============================================================
# 4. IMAGE TRANSFORMS
# ============================================================

train_transforms = transforms.Compose([

    transforms.Resize(
        (IMAGE_SIZE, IMAGE_SIZE)
    ),

    transforms.RandomHorizontalFlip(
        p=0.5
    ),

    transforms.RandomRotation(
        degrees=10
    ),

    transforms.ColorJitter(
        brightness=0.1,
        contrast=0.1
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


validation_transforms = transforms.Compose([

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
# 5. LOAD DATASETS
# ============================================================

print()
print("Loading training dataset...")

train_dataset = datasets.ImageFolder(

    TRAIN_DIR,

    transform=train_transforms

)


print("Loading validation dataset...")

validation_dataset = datasets.ImageFolder(

    VALIDATION_DIR,

    transform=validation_transforms

)


# ============================================================
# 6. CLASS INFORMATION
# ============================================================

print()

print(
    "Classes:",
    train_dataset.classes
)

print(
    "Class mapping:",
    train_dataset.class_to_idx
)

print(
    "Training images:",
    len(train_dataset)
)

print(
    "Validation images:",
    len(validation_dataset)
)


# ============================================================
# 7. DATA LOADERS
# ============================================================

train_loader = DataLoader(

    train_dataset,

    batch_size=BATCH_SIZE,

    shuffle=True,

    num_workers=0

)


validation_loader = DataLoader(

    validation_dataset,

    batch_size=BATCH_SIZE,

    shuffle=False,

    num_workers=0

)


# ============================================================
# 8. CREATE MODEL
# ============================================================

print()
print("Loading ResNet18...")

model = models.resnet18(

    weights=models.ResNet18_Weights.DEFAULT

)


# ============================================================
# 9. FREEZE BACKBONE
# ============================================================

for parameter in model.parameters():
    parameter.requires_grad = False

for parameter in model.layer4.parameters():
    parameter.requires_grad = True


# ============================================================
# 10. REPLACE FINAL LAYER
# ============================================================

number_of_features = model.fc.in_features


model.fc = nn.Linear(

    number_of_features,

    4

)


model = model.to(DEVICE)


# ============================================================
# 11. LOSS FUNCTION
# ============================================================

criterion = nn.CrossEntropyLoss()


# ============================================================
# 12. OPTIMIZER
# ============================================================

optimizer = optim.Adam(
    filter(
        lambda parameter: parameter.requires_grad,
        model.parameters()
    ),
    lr=LEARNING_RATE
)



# ============================================================
# 13. TRACK BEST MODEL
# ============================================================

best_validation_accuracy = 0.0

best_model_weights = copy.deepcopy(
    model.state_dict()
)


# ============================================================
# 14. TRAINING LOOP
# ============================================================

for epoch in range(NUM_EPOCHS):

    print()

    print(
        f"Epoch {epoch + 1}/{NUM_EPOCHS}"
    )

    print(
        "-" * 40
    )


    # --------------------------------------------------------
    # TRAIN
    # --------------------------------------------------------

    model.train()

    running_loss = 0.0

    correct_predictions = 0

    total_predictions = 0


    for images, labels in train_loader:

        images = images.to(
            DEVICE
        )

        labels = labels.to(
            DEVICE
        )


        optimizer.zero_grad()


        outputs = model(
            images
        )


        loss = criterion(
            outputs,
            labels
        )


        loss.backward()


        optimizer.step()


        running_loss += (

            loss.item()
            * images.size(0)

        )


        _, predictions = torch.max(

            outputs,

            1

        )


        correct_predictions += (

            (predictions == labels)
            .sum()
            .item()

        )


        total_predictions += labels.size(0)


    training_loss = (

        running_loss
        / total_predictions

    )


    training_accuracy = (

        correct_predictions
        / total_predictions

    )


    # --------------------------------------------------------
    # VALIDATION
    # --------------------------------------------------------

    model.eval()

    validation_loss = 0.0

    validation_correct = 0

    validation_total = 0


    with torch.no_grad():

        for images, labels in validation_loader:

            images = images.to(
                DEVICE
            )

            labels = labels.to(
                DEVICE
            )


            outputs = model(
                images
            )


            loss = criterion(

                outputs,

                labels

            )


            validation_loss += (

                loss.item()
                * images.size(0)

            )


            _, predictions = torch.max(

                outputs,

                1

            )


            validation_correct += (

                (predictions == labels)
                .sum()
                .item()

            )


            validation_total += (

                labels.size(0)

            )


    validation_loss = (

        validation_loss
        / validation_total

    )


    validation_accuracy = (

        validation_correct
        / validation_total

    )


    # --------------------------------------------------------
    # PRINT RESULTS
    # --------------------------------------------------------

    print(
        f"Train Loss: {training_loss:.4f}"
    )

    print(
        f"Train Accuracy: {training_accuracy:.4f}"
    )

    print(
        f"Validation Loss: {validation_loss:.4f}"
    )

    print(
        f"Validation Accuracy: {validation_accuracy:.4f}"
    )


    # --------------------------------------------------------
    # SAVE BEST MODEL
    # --------------------------------------------------------

    if validation_accuracy > best_validation_accuracy:

        best_validation_accuracy = (
            validation_accuracy
        )


        best_model_weights = copy.deepcopy(

            model.state_dict()

        )


        print(
            "New best model!"
        )


# ============================================================
# 15. LOAD BEST MODEL
# ============================================================

model.load_state_dict(
    best_model_weights
)


# ============================================================
# 16. CREATE MODEL DIRECTORY
# ============================================================

os.makedirs(

    MODEL_DIR,

    exist_ok=True

)


# ============================================================
# 17. SAVE MODEL
# ============================================================

model_path = os.path.join(

    MODEL_DIR,

    "brain_tumor_resnet18.pth"

)


torch.save(

    {

        "model_state_dict":
            model.state_dict(),

        "class_names":
            train_dataset.classes,

        "class_to_idx":
            train_dataset.class_to_idx,

        "image_size":
            IMAGE_SIZE

    },

    model_path

)


# ============================================================
# 18. FINISHED
# ============================================================

print()

print(
    "=" * 60
)

print(
    "TRAINING COMPLETED"
)

print(
    "=" * 60
)

print(
    f"Best Validation Accuracy: "
    f"{best_validation_accuracy:.4f}"
)

print(
    f"Model saved to:"
)

print(
    model_path
)

print(
    "=" * 60
)