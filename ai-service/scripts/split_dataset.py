import os
import shutil
import random


# ==========================================
# CONFIGURATION
# ==========================================

SOURCE_DIR = r"C:\Users\jo X\Desktop\medical-ai-dataset\raw\brain-tumor-mri\Training"

OUTPUT_DIR = r"C:\Users\jo X\Desktop\medical-ai-dataset\processed"

TRAIN_DIR = os.path.join(
    OUTPUT_DIR,
    "train"
)

VALIDATION_DIR = os.path.join(
    OUTPUT_DIR,
    "validation"
)


# ==========================================
# SETTINGS
# ==========================================

VALIDATION_RATIO = 0.20

RANDOM_SEED = 42


# ==========================================
# CLASSES
# ==========================================

CLASSES = [
    "glioma",
    "meningioma",
    "notumor",
    "pituitary"
]


# ==========================================
# RANDOM SEED
# ==========================================

random.seed(
    RANDOM_SEED
)


# ==========================================
# CREATE DIRECTORIES
# ==========================================

os.makedirs(
    TRAIN_DIR,
    exist_ok=True
)

os.makedirs(
    VALIDATION_DIR,
    exist_ok=True
)


for class_name in CLASSES:

    os.makedirs(
        os.path.join(
            TRAIN_DIR,
            class_name
        ),
        exist_ok=True
    )

    os.makedirs(
        os.path.join(
            VALIDATION_DIR,
            class_name
        ),
        exist_ok=True
    )


# ==========================================
# PROCESS EACH CLASS
# ==========================================

for class_name in CLASSES:

    source_class_dir = os.path.join(
        SOURCE_DIR,
        class_name
    )


    train_class_dir = os.path.join(
        TRAIN_DIR,
        class_name
    )


    validation_class_dir = os.path.join(
        VALIDATION_DIR,
        class_name
    )


    # --------------------------------------
    # GET IMAGE FILES
    # --------------------------------------

    images = [

        file_name

        for file_name in os.listdir(
            source_class_dir
        )

        if file_name.lower().endswith(
            (
                ".jpg",
                ".jpeg",
                ".png"
            )
        )

    ]


    # --------------------------------------
    # SHUFFLE
    # --------------------------------------

    random.shuffle(
        images
    )


    # --------------------------------------
    # CALCULATE VALIDATION SIZE
    # --------------------------------------

    validation_count = int(

        len(images)

        * VALIDATION_RATIO

    )


    validation_images = images[
        :validation_count
    ]


    train_images = images[
        validation_count:
    ]


    # --------------------------------------
    # COPY TRAINING IMAGES
    # --------------------------------------

    for image_name in train_images:

        source_path = os.path.join(

            source_class_dir,

            image_name

        )


        destination_path = os.path.join(

            train_class_dir,

            image_name

        )


        shutil.copy2(

            source_path,

            destination_path

        )


    # --------------------------------------
    # COPY VALIDATION IMAGES
    # --------------------------------------

    for image_name in validation_images:

        source_path = os.path.join(

            source_class_dir,

            image_name

        )


        destination_path = os.path.join(

            validation_class_dir,

            image_name

        )


        shutil.copy2(

            source_path,

            destination_path

        )


    # --------------------------------------
    # PRINT RESULTS
    # --------------------------------------

    print(
        f"{class_name}:"
    )

    print(
        f"  Total: {len(images)}"
    )

    print(
        f"  Train: {len(train_images)}"
    )

    print(
        f"  Validation: {len(validation_images)}"
    )


# ==========================================
# FINISHED
# ==========================================

print()
print(
    "Dataset split completed successfully!"
)