import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { getResult } from "../../lib/api";
import { Button, Card, Grid, Kicker, Notice, Page, Shell, Subtitle } from "../../components/ui";

export default function Result() {
  const router = useRouter();
  const { session_id } = router.query;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!session_id || typeof window === "undefined") return;
    const cached = sessionStorage.getItem(`result:${session_id}`);
    if (cached) {
      setData(JSON.parse(cached));
    } else {
      getResult(session_id)
        .then((res) => setData(res))
        .catch((err) => setError(err.message || "Failed to load result"));
    }
  }, [session_id]);

  if (!session_id) return null;

  if (error) {
    return (
      <Page>
        <Shell>
          <Card>
            <Notice>{error}</Notice>
          </Card>
        </Shell>
      </Page>
    );
  }

  if (!data) {
    return (
      <Page>
        <Shell>
          <Card>Loading...</Card>
        </Shell>
      </Page>
    );
  }

  const result = data.result || data;
  const finalScores = result.final_scores || {};

  return (
    <Page>
      <Shell>
        <Card style={{ marginBottom: 18 }}>
          <Kicker>Result</Kicker>
          <h1 style={{ margin: "8px 0" }}>Match complete</h1>
          <Subtitle>{result.win_reason || ""}</Subtitle>
        </Card>

        <Grid className="two">
          <Card>
            <Kicker>Scores</Kicker>
            <p className="mono">Player 0: {finalScores[0] ?? "-"}</p>
            <p className="mono">Player 1: {finalScores[1] ?? "-"}</p>
          </Card>
          <Card>
            <Kicker>Winners</Kicker>
            <p className="mono">
              {result.winners ? result.winners.join(", ") : "-"}
            </p>
          </Card>
        </Grid>

        <Card style={{ marginTop: 18 }}>
          <Kicker>What next</Kicker>
          <div style={{ display: "flex", gap: 12 }}>
            <Button variant="primary" onClick={() => router.push("/setup")}>
              Start new game
            </Button>
            <Button variant="secondary" onClick={() => router.push("/")}>Back to home</Button>
          </div>
        </Card>
      </Shell>
    </Page>
  );
}
