import { useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../auth";
import { api } from "../api";
import type { Swap, User } from "../types";
import Modal from "./Modal";
import { ArrowRight, Repeat } from "./icons";

interface RequestSwapModalProps {
  target: User;
  onClose: () => void;
  onCreated: (swap: Swap) => void;
}

export default function RequestSwapModal({
  target,
  onClose,
  onCreated,
}: RequestSwapModalProps) {
  const { user } = useAuth();
  const myOffers = user?.offers ?? [];

  const preferredOffered = target.match?.they_want
    .map((skill) => myOffers.find((offer) => offer.skill.id === skill.id))
    .find(Boolean);

  const [offeredId, setOfferedId] = useState<number | "">(
    preferredOffered?.id ?? myOffers[0]?.id ?? "",
  );
  const [requestedId, setRequestedId] = useState<number | "">(
    target.match?.they_offer[0]?.id ?? target.offers[0]?.skill.id ?? "",
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const offered = myOffers.find((offer) => offer.id === Number(offeredId));
  const requested = target.offers.find(
    (offer) => offer.skill.id === Number(requestedId),
  );

  const canSubmit =
    Boolean(offered) && Boolean(requested) && myOffers.length > 0 && target.offers.length > 0;

  async function submit() {
    if (!offered) {
      setError("Choose one of your skills to offer first.");
      return;
    }
    if (!requested) {
      setError("Choose a skill you would like to learn.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const swap = await api<Swap>("/swaps", {
        method: "POST",
        body: JSON.stringify({
          receiver_id: target.id,
          offered_skill_id: offered.skill.id,
          requested_skill_id: requested.skill.id,
          message,
        }),
      });
      onCreated(swap);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      wide
      title={`Request an exchange with ${target.name.split(" ")[0]}`}
      subtitle="No money changes hands — you both teach, you both learn."
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={submit}
            disabled={busy || !canSubmit}
          >
            {busy ? "Sending…" : "Send request"}
            {!busy ? <ArrowRight size={15} /> : null}
          </button>
        </>
      }
    >
      {myOffers.length === 0 ? (
        <div className="notice">
          You have not listed any skills to offer yet.{" "}
          <Link to="/me" onClick={onClose}>
            Add a skill to your profile
          </Link>{" "}
          first.
        </div>
      ) : target.offers.length === 0 ? (
        <div className="notice">
          {target.name} has not listed any skills they can teach yet.
        </div>
      ) : (
        <div className="swap-form">
          <div className="swap-selects">
            <div className="swap-select">
              <span className="mini-label">You offer</span>
              <select
                className="input"
                value={offeredId}
                onChange={(event) =>
                  setOfferedId(
                    event.target.value === "" ? "" : Number(event.target.value),
                  )
                }
              >
                {myOffers.map((offer) => (
                  <option key={offer.id} value={offer.id}>
                    {offer.skill.name} · {offer.level}
                  </option>
                ))}
              </select>
            </div>

            <span className="swap-select-icon" aria-hidden="true">
              <Repeat size={18} />
            </span>

            <div className="swap-select">
              <span className="mini-label">You learn</span>
              <select
                className="input"
                value={requestedId}
                onChange={(event) =>
                  setRequestedId(
                    event.target.value === "" ? "" : Number(event.target.value),
                  )
                }
              >
                {target.offers.map((offer) => (
                  <option key={offer.id} value={offer.skill.id}>
                    {offer.skill.name} · {offer.level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {offered && requested ? (
            <p className="swap-summary">
              You trade <strong>{offered.skill.name}</strong> for{" "}
              <strong>{requested.skill.name}</strong> with{" "}
              {target.name.split(" ")[0]}.
            </p>
          ) : null}

          <label className="field">
            <span>Message</span>
            <textarea
              className="input"
              rows={4}
              maxLength={1000}
              placeholder={`Hi ${target.name.split(" ")[0]}, here's what I had in mind…`}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}
        </div>
      )}
    </Modal>
  );
}
