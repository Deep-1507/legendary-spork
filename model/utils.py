import numpy as np
from PIL import Image
from mtcnn.mtcnn import MTCNN
from keras_facenet import FaceNet

# Load models ONCE
detector = MTCNN()
embedder = FaceNet()

def extract_faces(filename, required_size=(160,160)):

    image = Image.open(filename)
    image = image.convert("RGB")
    pixels = np.asarray(image)

    faces = detector.detect_faces(pixels)

    extracted_faces = []

    for face in faces:

        x1, y1, width, height = face["box"]

        x1 = max(0, x1)
        y1 = max(0, y1)

        x2 = x1 + width
        y2 = y1 + height

        cropped = pixels[y1:y2, x1:x2]

        if cropped.size == 0:
            continue

        image = Image.fromarray(cropped)
        image = image.resize(required_size)

        extracted_faces.append(
            np.asarray(image)
        )

    return extracted_faces


def get_embedding(face):

    face = face.astype("float32")

    sample = np.expand_dims(
        face,
        axis=0
    )

    embedding = embedder.embeddings(
        sample
    )

    return embedding[0]