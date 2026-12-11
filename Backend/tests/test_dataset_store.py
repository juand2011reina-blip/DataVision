from contextlib import closing
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from app import auth_store
from app import dataset_store
from app.models.models import Dataset, User


class DatasetStoreTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.database_path = Path(self.temp_dir.name) / "test.sqlite3"
        self.database_path_patch = patch.object(
            auth_store, "DATABASE_PATH", self.database_path
        )
        self.database_path_patch.start()
        auth_store.initialize_database()
        dataset_store.initialize_dataset_store()
        user = auth_store.create_account(
            "Test User", "test@example.com", "CorrectHorse123!"
        )
        if user is None:
            raise AssertionError("The test account was not created.")
        self.owner_id = user["id"]

    def tearDown(self):
        self.database_path_patch.stop()
        self.temp_dir.cleanup()

    def test_create_dataset_returns_persisted_data(self):
        dataset = dataset_store.create_dataset(
            dataset_id="dataset-1",
            owner_id=self.owner_id,
            name="Sales",
            filename="sales.csv",
            path="sales.csv",
            stats={
                "rows": 1,
                "columns": 1,
                "duplicates": 0,
                "nulls_total": 0,
                "nulls_by_col": {"Sales": 0},
                "preview": [{"Sales": "10"}],
            },
        )

        self.assertEqual(dataset["id"], "dataset-1")
        self.assertEqual(dataset["preview"], [{"Sales": "10"}])
        self.assertIsNone(dataset["cleaned_path"])

    def test_orm_models_match_the_sqlite_store_schema(self):
        with closing(sqlite3.connect(self.database_path)) as connection:
            user_columns = {
                row[1] for row in connection.execute("PRAGMA table_info(users)")
            }
            dataset_columns = {
                row[1] for row in connection.execute("PRAGMA table_info(datasets)")
            }

        self.assertEqual(user_columns, set(User.__table__.columns.keys()))
        self.assertEqual(dataset_columns, set(Dataset.__table__.columns.keys()))


if __name__ == "__main__":
    unittest.main()
