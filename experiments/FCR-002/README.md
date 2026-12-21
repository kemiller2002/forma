# FCR-002: HelixNote sign-in pilot

The second pilot of `RQ-FORMA-2026-A005`: HelixNote's sign-in, loading and failed-start states as a generated Forma route, rendered by the real Limen kernel. Results and limits are in [`REPORT.md`](REPORT.md).

| Path | What it is |
| --- | --- |
| `source/index.forma` | The route's source |
| `helixnote-auth.view.json` | The engine's view keys and events for these states |
| `policy.json` | Registry and stylesheet pins, permitted script |
| `states/` | Projections used for the checks |
| `harness/limen-run.mjs` | Renders the compiled page with Limen and a stand-in engine |
| `results/baseline/` | The live page (HelixNote `b43b14e`, Forma 1.0.1) |
| `results/generated/` | The generated route |
| `results/bypass.txt` | Bypass attempts and the diagnostics that refused them |
| `out/` | Compiled output. Not committed; `experiments/FCR-001/harness/rebuild.sh` regenerates it |

The compositions are shared with FCR-001: `experiments/FCR-001/compositions/application.forma`.

HelixNote itself is not changed by this pilot.
