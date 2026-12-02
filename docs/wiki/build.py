"""Build a portable handbook from the checked-out sources and actual solver frames."""
import base64
import json
import math
from pathlib import Path

from kneelab.model import Config, cycle, geometry

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def make_wiki():
    files = json.loads((HERE / "files.json").read_text())
    for file in files:
        lines = (ROOT / file["path"]).read_text().splitlines()
        file["line"] = next(i for i, line in enumerate(lines, 1) if file["anchor"] in line)
        file["source"] = lines

    base = json.loads((ROOT / "examples/default.json").read_text())
    cases = {}
    for ratio in (0.5, 1, 2):
        config = Config.from_dict({**base, "k2_ratio": ratio})
        result = cycle(config)
        frames = []
        for row in result["rows"]:
            if not row["valid"]:
                raise ValueError("The handbook example requires a complete default motion.")
            g, error = geometry(config, math.radians(row["q_deg"] + config.clocking_deg))
            if error:
                raise ValueError(error)
            keys = ("t", "q_deg", "qdot", "qddot", "hip", "knee", "foot", "A", "B",
                    "fz", "tau_out", "tau_in", "forces", "motor_speed", "motor_power",
                    "reaction_input", "reaction_knee", "twist_deg", "torsional_stiffness",
                    "moment_residual", "power_residual", "closure_m")
            frames.append({**{key: row[key] for key in keys}, "arm": g["arm_out"],
                           "beta": math.degrees(g["beta"])})
        cases[str(ratio)] = {"rows": frames, "summary": result["summary"]}

    operations = json.loads((HERE / "operations.json").read_text())
    payload = json.dumps({"files": files, "cases": cases, "base": base, "operations": operations},
                         ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    # Inline JSON must not be able to terminate the HTML script element.
    payload = payload.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
    assets = HERE / "math-assets"
    font = base64.b64encode((assets / "latinmodernmath.woff2").read_bytes()).decode("ascii")
    style = (HERE / "wiki.css").read_text().replace("__MATH_FONT__", font)
    style += "\n/* " + (assets / "FONT-LICENSE.txt").read_text() + " */"
    scripts = ("prism.js", "math-assets/temml.min.js", "equations.js", "sprocket520.js", "wiki.js")
    return ((HERE / "layout.html").read_text()
            .replace("<!--WIKI_STYLE-->", style)
            .replace("<!--WIKI_SCRIPT-->", "\n".join((HERE / script).read_text() for script in scripts))
            .replace("<!--WIKI_DATA-->", payload))
