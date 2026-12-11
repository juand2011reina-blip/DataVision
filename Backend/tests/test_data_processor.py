import unittest

import pandas as pd

from app.services.data_processor import _parse_dates, apply_cleaning_pipeline


class DataProcessorTests(unittest.TestCase):
    def test_parse_dates_preserves_iso_and_day_first_dates(self):
        values = pd.Series(["2026-01-02", "02/01/2026", "2026-12-09"])

        parsed = _parse_dates(values)

        self.assertEqual(
            parsed.dt.strftime("%Y-%m-%d").tolist(),
            ["2026-01-02", "2026-01-02", "2026-12-09"],
        )

    def test_cleaning_honors_disabled_rules(self):
        source = pd.DataFrame(
            {
                "Canal": ["Online", None, " Online "],
                "Region": ["Norte", None, "Norte"],
            }
        )

        cleaned = apply_cleaning_pipeline(
            source,
            remove_duplicates=False,
            recover_channel=False,
            fill_region=False,
            normalize_formats=False,
        )

        self.assertEqual(len(cleaned), 3)
        self.assertTrue(pd.isna(cleaned.loc[1, "Canal"]))
        self.assertTrue(pd.isna(cleaned.loc[1, "Region"]))
        self.assertEqual(cleaned.loc[2, "Canal"], " Online ")

    def test_cleaning_applies_rules_to_case_insensitive_columns(self):
        source = pd.DataFrame(
            {
                "Canal": ["Online", None, " Online ", "  "],
                "REGION": ["Norte", None, "Norte", ""],
            }
        )

        cleaned = apply_cleaning_pipeline(source)

        self.assertEqual(len(cleaned), 2)
        self.assertEqual(cleaned["Canal"].tolist(), ["Online", "Online"])
        self.assertEqual(cleaned["REGION"].tolist(), ["Norte", "Sin asignar"])

    def test_preview_stats_convert_null_counts_to_json_safe_integers(self):
        import json
        import tempfile
        from pathlib import Path

        from app.services.data_processor import analyze_csv_preview

        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "sales.csv"
            path.write_text("channel,amount\nOnline,\n", encoding="utf-8")

            stats = analyze_csv_preview(str(path))

            self.assertEqual(stats["nulls_by_col"], {"channel": 0, "amount": 1})
            self.assertEqual(json.loads(json.dumps(stats["nulls_by_col"]))["amount"], 1)


if __name__ == "__main__":
    unittest.main()
