import unittest

import pandas as pd

from app.utils.exporters import export_to_xlsx


class ExporterTests(unittest.TestCase):
    def test_xlsx_export_returns_a_workbook(self):
        content = export_to_xlsx(pd.DataFrame({"canal": ["Online"], "importe": [12.5]}))

        self.assertTrue(content.startswith(b"PK\x03\x04"))


if __name__ == "__main__":
    unittest.main()
