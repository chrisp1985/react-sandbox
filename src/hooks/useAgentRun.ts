import { useEffect, useState } from "react";
import axios from "axios";
import {
  connectAgentRun,
  getAgentRun,
  type AgentRunStatus,
  type PersistedAgentEvent,
} from "../api/agentRuns";

export type AgentRunInfo = {
  runId: string;
  runType: string;
  subjectId: string;
};

export type UseAgentRunOptions = {
  /** Noun used in user-facing messages, e.g. "assessment" or "analysis". */
  noun?: string;
};

export function useAgentRun<TEvent, TResult>(
  runId: string | null,
  { noun = "assessment" }: UseAgentRunOptions = {},
) {
  const [events, setEvents] = useState<PersistedAgentEvent<TEvent>[]>([]);

  const [status, setStatus] = useState<AgentRunStatus | null>(null);

  const [result, setResult] = useState<TResult | null>(null);

  const [error, setError] = useState<string | null>(null);

  const [connected, setConnected] = useState(false);

  const [loadingResult, setLoadingResult] = useState(false);

  const [checkingRun, setCheckingRun] = useState(false);

  const [runMissing, setRunMissing] = useState(false);

  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [connectionAttempt, setConnectionAttempt] = useState(0);

  const [runInfo, setRunInfo] = useState<AgentRunInfo | null>(null);

  // Why the last attempt failed, while the run is queued again for retry.
  // Not an error: the run is still in progress.
  const [retryMessage, setRetryMessage] = useState<string | null>(null);

  useEffect(() => {
    setEvents([]);
    setRunInfo(null);
    setStatus(null);
    setCheckingRun(Boolean(runId));
    setRunMissing(false);
    setConnectionError(null);
    setResult(null);
    setError(null);
    setConnected(false);
    setLoadingResult(false);
    setRetryMessage(null);

    if (!runId) {
      return;
    }

    const controller = new AbortController();

    let lastSequence = 0;

    const recoverResult = async () => {
      setLoadingResult(true);

      try {
        const run = await getAgentRun<TResult>(runId, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        setStatus(run.status);

        if (run.status === "completed") {
          if (run.result === null) {
            throw new Error("Completed run has no result");
          }

          setResult(run.result);
        }

        if (run.status === "failed") {
          setError(run.errorMessage ?? "Agent execution failed");
        }
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to retrieve agent result",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingResult(false);
        }
      }
    };

    let disconnect: (() => void) | undefined;

    const initialiseConnection = async () => {
      try {
        const run = await getAgentRun<TResult>(runId, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        setRunInfo({
          runId: run.runId,
          runType: run.runType,
          subjectId: run.subjectId,
        });
        setStatus(run.status);
        setRetryMessage(
          run.status === "queued" ? run.errorMessage : null,
        );
        setCheckingRun(false);
      } catch (error: unknown) {
        if (controller.signal.aborted) {
          return;
        }

        setCheckingRun(false);

        if (axios.isAxiosError(error) && error.response?.status === 404) {
          setRunMissing(true);
          setError(
            `The previous ${noun} no longer exists. ` +
              `You can start a new ${noun}.`,
          );
        } else {
          setConnectionError(
            `Unable to retrieve the ${noun}. ` +
              "Please retry the connection.",
          );
        }

        return;
      }

      disconnect = connectAgentRun<TEvent>(runId, {
        onEvent: (event) => {
          if (
            controller.signal.aborted ||
            event.runId !== runId ||
            event.sequence <= lastSequence
          ) {
            return;
          }

          lastSequence = event.sequence;

          setEvents((previous) => [...previous, event]);
        },

        onStatus: (status, errorMessage) => {
          if (!controller.signal.aborted) {
            setStatus(status);
            setRetryMessage(status === "queued" ? errorMessage : null);
          }
        },

        onFinished: (status) => {
          if (!controller.signal.aborted) {
            setStatus(status);
            setRetryMessage(null);
            void recoverResult();
          }
        },

        onConnectionChange: (connected) => {
          if (!controller.signal.aborted) {
            setConnected(connected);
          }
        },

        onError: (message) => {
          if (!controller.signal.aborted) {
            setConnected(false);
            setConnectionError(message);
          }
        },
      });
    };

    void initialiseConnection();

    return () => {
      controller.abort();
      disconnect?.();
    };
  }, [runId, connectionAttempt, noun]);

    const running =
        checkingRun ||
        status === 'queued' ||
        status === 'processing';

    /** An attempt failed and the run is queued again: not stuck, not failed. */
    const retryPending = status === 'queued' && retryMessage !== null;

    const retryConnection = () => {
        setConnectionAttempt(previous => previous + 1);
    };        

  return {
    events,
    status,
    result,
    error,
    connected,
    running,
    loadingResult,
    checkingRun,
    runMissing,
    runInfo,
    connectionError,
    retryConnection,
    retryPending,
    retryMessage,
  };
}
