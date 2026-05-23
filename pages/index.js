import Link from "next/link";
import { ActionList, Badge, Card, InlinePill, Page, Shell, Subtitle, Title } from "../components/ui";

export default function Home() {
  return (
    <Page>
      <Shell className="hero">
        <Card>
          <Badge>Theory of Mind Games (tomg)</Badge>
          <Title>CaSiNo: Campfire Negotiation</Title>
          <div className="grid pill-row" style={{ marginTop: 8, marginBottom: 16 }}>
            <InlinePill>Two-player</InlinePill>
            <InlinePill>Negotiation</InlinePill>
            <InlinePill>Imperfect information game</InlinePill>
          </div>
          <Subtitle>
            You play as a camper negotiating with another camper over three
            shared resources: food, water, and firewood. Each resource has
            three units, and both players value them differently. Your goal is
            to reach a mutually acceptable allocation while earning a higher
            score.
          </Subtitle>
          <ActionList>
            <Link className="primary" href="/setup">Start a new game</Link>
          </ActionList>
        </Card>
        <Card>
          <div className="kicker">Theory of Mind Games</div>
          <h2>Core Focus</h2>
          <p className="mono">
            A suite of games designed to test negotiation, strategy, and
            reasoning about other players’ hidden goals.
          </p>
        </Card>
      </Shell>
    </Page>
  );
}
