import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { stepSession } from "../../lib/api";
import {
  ActionList,
  Button,
  Card,
  Grid,
  InlinePill,
  Kicker,
  Notice,
  Modal,
  Page,
  Shell
} from "../../components/ui";

const ACTIONS = ["chat", "deal", "accept", "reject", "walk_away"];

const emptyState = {
  state: null,
  observation: null,
  available_actions: [],
  log: [],
  done: false,
  result: null
};

export default function Play() {
  const router = useRouter();
  const { session_id } = router.query;
  const [data, setData] = useState(emptyState);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionType, setActionType] = useState("chat");
  const [chatMessage, setChatMessage] = useState("");
  const [deal, setDeal] = useState({ Food: 1, Water: 1, Firewood: 1 });
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [clientMeta, setClientMeta] = useState(null);
  const [optimisticMessages, setOptimisticMessages] = useState([]);
  const [pendingOpponent, setPendingOpponent] = useState(false);
  const messageLogRef = useRef(null);

  useEffect(() => {
    if (!session_id || typeof window === "undefined") return;
    const cached = sessionStorage.getItem(`session:${session_id}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      setData(parsed);
      if (parsed.available_actions?.length) {
        setActionType(parsed.available_actions[0].type || "chat");
      }
    }
    const meta = sessionStorage.getItem(`session_meta:${session_id}`);
    if (meta) {
      setClientMeta(JSON.parse(meta));
    }
  }, [session_id]);

  useEffect(() => {
    if (data.done && data.result) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem(`result:${session_id}`, JSON.stringify(data));
      }
      router.push(`/result/${session_id}`);
    }
  }, [data, router, session_id]);

  const availableActions = useMemo(() => {
    return data.available_actions || [];
  }, [data.available_actions]);

  const canTake = (type) => availableActions.some((a) => a.type === type);
  const canSubmit =
    canTake(actionType) &&
    (actionType !== "chat" || (chatMessage && chatMessage.trim().length > 0));

  const submit = async () => {
    if (!session_id) return;
    setLoading(true);
    setError(null);
    if (actionType === "chat" && chatMessage.trim()) {
      setOptimisticMessages((prev) => [
        ...prev,
        { type: "player", from_player: "you", content: chatMessage.trim() }
      ]);
    }
    if (actionType !== "chat") {
      setOptimisticMessages((prev) => [
        ...prev,
        { type: "player", from_player: "you", content: summarizeAction(actionType, deal) }
      ]);
    }
    setPendingOpponent(true);
    try {
      const payload = buildActionPayload(actionType, chatMessage, deal);
      const res = await stepSession(session_id, payload);
      setData(res);
      if (typeof window !== "undefined") {
        sessionStorage.setItem(`session:${session_id}`, JSON.stringify(res));
      }
      setChatMessage("");
      setOptimisticMessages([]);
      setPendingOpponent(false);
    } catch (err) {
      setError(err.message || "Action failed");
      setPendingOpponent(false);
    } finally {
      setLoading(false);
    }
  };

  const observation = data.observation;
  const priorities = observation?.payload?.priorities || {};
  const pendingDeal = data.state?.pending_deal;
  const systemMessages = data.log.filter((entry) => entry.type === "system");
  const minUtterances =
    data.state?.min_utterances ??
    observation?.payload?.min_utterances ??
    clientMeta?.min_utterances ??
    null;
  const systemSummary = buildSystemSummary(systemMessages[0]?.content, minUtterances);
  const playerMessages = data.log.filter((entry) => entry.type !== "system");
  const combinedMessages = [...playerMessages, ...optimisticMessages];

  useEffect(() => {
    const el = messageLogRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [combinedMessages.length, pendingOpponent]);

  if (!session_id) {
    return null;
  }

  if (!observation) {
    return (
      <Page>
        <Shell>
          <Card>
            <Notice>Session not found. Please start from setup.</Notice>
          </Card>
        </Shell>
      </Page>
    );
  }

  return (
    <Page className="play">
      <Shell>
        <Grid className="two compact-two play-grid">
          <Card className="state-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <Kicker>State</Kicker>
              <p className="mono small">Turn {data.state?.turn}</p>
            </div>
            <div className="state-scroll">
              <div>
                <Kicker>System</Kicker>
                {systemSummary ? (
                  <div className="system-summary">
                    {systemSummary.split("\n").map((line, idx) => (
                      <p key={`system-line-${idx}`} className="mono">
                        {line}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="mono">No system summary.</p>
                )}
              </div>
              <div>
                <Kicker>Your Priorities</Kicker>
                <Grid>
                  {Object.entries(priorities).map(([key, value]) => (
                    <InlinePill key={key}>
                      {key}: {value} ({priorityScore(value)})
                    </InlinePill>
                  ))}
                </Grid>
              </div>
              <div>
                <Kicker>Pending Deal</Kicker>
                {pendingDeal ? (
                  <Notice className="pending-deal">
                    <div className="mono">Proposer: Player {pendingDeal.proposer_id}</div>
                    <div className="mono">You: {formatAllocation(pendingDeal.allocation?.["0"])}</div>
                    <div className="mono">Opponent: {formatAllocation(pendingDeal.allocation?.["1"])}</div>
                  </Notice>
                ) : (
                  <p className="mono">No pending deal.</p>
                )}
              </div>
            </div>
          </Card>
          <Card className="message-card">
            <Kicker>Messages</Kicker>
            <div className="log" ref={messageLogRef}>
              {combinedMessages.map((entry, idx) => {
                const isYou =
                  entry.from_player === "you" ||
                  String(entry.from_player) === "0";
                return (
                <div
                  key={`${entry.type}-${idx}`}
                  className={`log-entry ${isYou ? "you" : "opponent"}`}
                >
                  <div className="mono" style={{ fontSize: 12 }}>
                    {isYou ? "YOU" : "OPPONENT"}
                  </div>
                  <div>{entry.content}</div>
                </div>
              )})}
              {pendingOpponent ? (
                <div className="log-entry pending">
                  <div className="mono" style={{ fontSize: 12 }}>OPPONENT</div>
                  <div className="typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              ) : null}
            </div>
          </Card>
        </Grid>

        <Card style={{ marginTop: 16 }}>
          <Kicker>Your Action</Kicker>
          <ActionList style={{ marginBottom: 12 }}>
            {ACTIONS.map((type) => (
              <button
                key={type}
                className={actionType === type ? "active" : ""}
                onClick={() => setActionType(type)}
                disabled={!canTake(type)}
                style={{ opacity: canTake(type) ? 1 : 0.4 }}
              >
                {type}
              </button>
            ))}
          </ActionList>

          {actionType === "chat" && canTake("chat") ? (
            <div className="form-row">
              <label>Message</label>
              <textarea
                rows={3}
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Say something..."
              />
            </div>
          ) : null}

          {actionType === "deal" && canTake("deal") ? (
            <div className="grid two">
              {Object.keys(deal).map((key) => (
                <div className="form-row" key={key}>
                  <label>{key}</label>
                  <input
                    type="number"
                    min={0}
                    max={3}
                    value={deal[key]}
                    onChange={(e) => setDeal({ ...deal, [key]: Number(e.target.value) })}
                  />
                </div>
              ))}
            </div>
          ) : null}

          {error ? <Notice>{error}</Notice> : null}

          <ActionList style={{ marginTop: 14 }}>
            <Button variant="primary" onClick={submit} disabled={loading || !canSubmit}>
              {loading ? "Submitting..." : "Submit action"}
            </Button>
            <Button variant="secondary" onClick={() => setShowLeaveConfirm(true)}>
              Leave
            </Button>
          </ActionList>
        </Card>
      </Shell>
      <Modal
        open={showLeaveConfirm}
        title="Leave game?"
        onClose={() => setShowLeaveConfirm(false)}
      >
        <p className="mono" style={{ marginTop: 0 }}>
          You will lose the current game state.
        </p>
        <ActionList style={{ marginTop: 16, justifyContent: "flex-end" }}>
          <Button variant="secondary" onClick={() => setShowLeaveConfirm(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setShowLeaveConfirm(false);
              router.push("/");
            }}
          >
            Leave game
          </Button>
        </ActionList>
      </Modal>
    </Page>
  );
}

function buildActionPayload(type, message, deal) {
  if (type === "chat") {
    return { type, message: message || "" };
  }
  if (type === "deal") {
    return {
      type,
      allocation: {
        Food: Number(deal.Food || 0),
        Water: Number(deal.Water || 0),
        Firewood: Number(deal.Firewood || 0)
      }
    };
  }
  return { type };
}

function formatAllocation(allocation) {
  if (!allocation) return "-";
  return `Food ${allocation.Food}, Water ${allocation.Water}, Firewood ${allocation.Firewood}`;
}

function priorityScore(level) {
  if (!level) return "-";
  const normalized = String(level).toLowerCase();
  if (normalized === "high") return 5;
  if (normalized === "medium") return 4;
  if (normalized === "low") return 3;
  return "-";
}

function buildSystemSummary(content, minUtterances) {
  if (!content || typeof content !== "string") return "";
  const lines = [];

  const playerMatch = content.match(/You are Player\s+(\d+)/i);
  if (playerMatch) {
    lines.push(`You are Player ${playerMatch[1]}.`);
  }

  if (content.match(/Maximize your total score/i)) {
    lines.push("Goal: maximize your total score.");
  }

  const maxScoreMatch = content.match(/Maximum possible score:\s*([0-9]+)/i);
  if (maxScoreMatch) {
    lines.push(`Max score: ${maxScoreMatch[1]}.`);
  }

  const walkAwayMatch = content.match(/WALK_AWAY.*?\(both get\s*([0-9]+)\s*points\)/is);
  if (walkAwayMatch) {
    lines.push(`Walk away: both get ${walkAwayMatch[1]} points.`);
  }

  const walkAwayAfterMatch = content.match(/Walk away allowed after you propose\s*([0-9]+)\s*deal/i);
  if (walkAwayAfterMatch) {
    lines.push(`Walk away allowed after ${walkAwayAfterMatch[1]} deal(s).`);
  }

  if (content.match(/The game ends when:/i)) {
    lines.push("Ends on accept, walk away, or turn limit.");
  }

  if (Number.isFinite(minUtterances)) {
    lines.push(`Deal requires at least ${minUtterances} chat message(s).`);
  }

  return lines.join("\n");
}

function summarizeAction(type, deal) {
  if (type === "deal") {
    return `Propose deal: Food ${Number(deal.Food || 0)}, Water ${Number(deal.Water || 0)}, Firewood ${Number(deal.Firewood || 0)}`;
  }
  if (type === "accept") return "Accept deal";
  if (type === "reject") return "Reject deal";
  if (type === "walk_away") return "Walk away";
  return "Action sent";
}
