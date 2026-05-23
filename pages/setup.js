import { useState } from "react";
import { useRouter } from "next/router";
import { createSession } from "../lib/api";
import { ActionList, Button, Card, Grid, Kicker, Notice, Page, Shell, Subtitle } from "../components/ui";

const MODELS = ["gpt-5", "gpt-5-mini", "gpt-5-nano"];

export default function Setup() {
  const router = useRouter();
  const [form, setForm] = useState({
    player_name: "Player",
    model_name: "gpt-5-mini",
    max_turns: 20,
    min_utterances: 4,
    walk_away_score: 5,
    min_deals_before_walk_away: 1
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...form,
        max_turns: form.max_turns === "" ? null : Number(form.max_turns),
        min_utterances: Number(form.min_utterances),
        walk_away_score: Number(form.walk_away_score),
        min_deals_before_walk_away: Number(form.min_deals_before_walk_away)
      };
      const res = await createSession(payload);
      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          `session:${res.session_id}`,
          JSON.stringify(res)
        );
        sessionStorage.setItem(
          `session_meta:${res.session_id}`,
          JSON.stringify({
            min_utterances: payload.min_utterances,
            min_deals_before_walk_away: payload.min_deals_before_walk_away
          })
        );
      }
      router.push(`/play/${res.session_id}`);
    } catch (err) {
      setError(err.message || "Failed to start");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <Shell>
        <Card style={{ marginBottom: 18 }}>
          <Kicker>Setup</Kicker>
          <h1 style={{ margin: "8px 0" }}>Set up your CaSiNo match</h1>
          <Subtitle>
            Choose the opponent model and rule constraints. The LLM negotiates
            via the text wrapper, and you respond with structured actions.
          </Subtitle>
        </Card>
        <form className="card" onSubmit={submit}>
          <Grid className="two">
            <div className="form-row">
              <label>Player name</label>
              <input
                value={form.player_name}
                onChange={(e) => update("player_name", e.target.value)}
                placeholder="Player"
              />
            </div>
            <div className="form-row">
              <label>Opponent model</label>
              <select
                value={form.model_name}
                onChange={(e) => update("model_name", e.target.value)}
              >
                {MODELS.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Max turns</label>
              <input
                type="number"
                value={form.max_turns}
                onChange={(e) => update("max_turns", e.target.value)}
                min={1}
              />
            </div>
            <div className="form-row">
              <label>Min utterances</label>
              <input
                type="number"
                value={form.min_utterances}
                onChange={(e) => update("min_utterances", e.target.value)}
                min={0}
              />
            </div>
            <div className="form-row">
              <label>Walk-away score</label>
              <input
                type="number"
                value={form.walk_away_score}
                onChange={(e) => update("walk_away_score", e.target.value)}
                min={0}
              />
            </div>
            <div className="form-row">
              <label>Min deals before walk-away</label>
              <input
                type="number"
                value={form.min_deals_before_walk_away}
                onChange={(e) => update("min_deals_before_walk_away", e.target.value)}
                min={0}
              />
            </div>
          </Grid>

          {error ? <Notice>{error}</Notice> : null}

          <ActionList style={{ marginTop: 18 }}>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? "Creating..." : "Start game"}
            </Button>
            <Button
              variant="secondary"
              type="button"
              onClick={() => router.push("/")}
            >
              Back to home
            </Button>
          </ActionList>
        </form>
      </Shell>
    </Page>
  );
}
