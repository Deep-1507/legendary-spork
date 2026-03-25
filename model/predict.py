import sys
import numpy as np
import os
import json

from sklearn.preprocessing import Normalizer
from sklearn.preprocessing import LabelEncoder
from sklearn.svm import SVC

from utils import extract_faces, get_embedding


def predict_attendance(image_path):

    BASE_DIR = os.path.dirname(
        os.path.abspath(__file__)
    )

    data_path = os.path.join(
        BASE_DIR,
        "dataset-embedding1.npz"
    )
    data = np.load(data_path)

    X_train = data["arr_0"]
    y_train = data["arr_1"]

    # Normalize

    l2_norm = Normalizer(norm="l2")

    X_train = l2_norm.transform(
        X_train
    )

    # Encode labels

    label_enc = LabelEncoder()

    label_enc.fit(y_train)

    y_train = label_enc.transform(
        y_train
    )

    # Train SVM

    model = SVC(
        kernel="rbf",
        probability=True,
        class_weight="balanced"
    )

    model.fit(
        X_train,
        y_train
    )

    faces = extract_faces(
        image_path
    )

    if len(faces) == 0:

        print(json.dumps({"names": []}))

        return

    recognized_students = set()

    for face in faces:

        embedding = get_embedding(
            face
        )

        embedding = l2_norm.transform(
            [embedding]
        )

        yhat_class = model.predict(
            embedding
        )

        yhat_prob = model.predict_proba(
            embedding
        )

        class_index = yhat_class[0]

        probability = (
            yhat_prob[0, class_index] * 100
        )

        if probability > 70:

            name = label_enc.inverse_transform(
                yhat_class
            )[0]

            recognized_students.add(
                name
            )

    if len(recognized_students) == 0:
        result = {
            "names": []
        }
    else:
        result = {
            "names": list(recognized_students)
        }
    print(json.dumps(result))


if __name__ == "__main__":

    image_path = sys.argv[1]

    predict_attendance(
        image_path
    )