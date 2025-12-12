"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

interface Peer {
  odId: Id<"users">;
  connection: RTCPeerConnection;
  stream: MediaStream | null;
}

export function useWebRTC(meetingId: string, localStream: MediaStream | null) {
  const [peers, setPeers] = useState<Map<string, Peer>>(new Map());
  const peersRef = useRef<Map<string, Peer>>(new Map());

  const sendSignal = useMutation(api.signals.sendSignal);
  const deleteSignal = useMutation(api.signals.deleteSignal);
  const signals = useQuery(api.signals.getSignals, { meetingId });

  const createPeerConnection = useCallback(
    (odId: Id<"users">) => {
      const pc = new RTCPeerConnection(ICE_SERVERS);

      if (localStream) {
        localStream.getTracks().forEach((track) => {
          pc.addTrack(track, localStream);
        });
      }

      pc.onicecandidate = async (event) => {
        if (event.candidate) {
          await sendSignal({
            toUserId: odId,
            meetingId,
            type: "ice-candidate",
            data: JSON.stringify(event.candidate),
          });
        }
      };

      pc.ontrack = (event) => {
        const peer = peersRef.current.get(odId);
        if (peer) {
          peer.stream = event.streams[0];
          peersRef.current.set(odId, peer);
          setPeers(new Map(peersRef.current));
        }
      };

      return pc;
    },
    [localStream, meetingId, sendSignal]
  );

  const createOffer = useCallback(
    async (odId: Id<"users">) => {
      const pc = createPeerConnection(odId);
      peersRef.current.set(odId, { odId, connection: pc, stream: null });
      setPeers(new Map(peersRef.current));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      await sendSignal({
        toUserId: odId,
        meetingId,
        type: "offer",
        data: JSON.stringify(offer),
      });
    },
    [createPeerConnection, meetingId, sendSignal]
  );

  const handleOffer = useCallback(
    async (fromUserId: Id<"users">, offer: RTCSessionDescriptionInit) => {
      const pc = createPeerConnection(fromUserId);
      peersRef.current.set(fromUserId, { odId: fromUserId, connection: pc, stream: null });
      setPeers(new Map(peersRef.current));

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      await sendSignal({
        toUserId: fromUserId,
        meetingId,
        type: "answer",
        data: JSON.stringify(answer),
      });
    },
    [createPeerConnection, meetingId, sendSignal]
  );

  const handleAnswer = useCallback(
    async (fromUserId: Id<"users">, answer: RTCSessionDescriptionInit) => {
      const peer = peersRef.current.get(fromUserId);
      if (peer) {
        await peer.connection.setRemoteDescription(new RTCSessionDescription(answer));
      }
    },
    []
  );

  const handleIceCandidate = useCallback(
    async (fromUserId: Id<"users">, candidate: RTCIceCandidateInit) => {
      const peer = peersRef.current.get(fromUserId);
      if (peer) {
        await peer.connection.addIceCandidate(new RTCIceCandidate(candidate));
      }
    },
    []
  );

  useEffect(() => {
    if (!signals) return;

    signals.forEach(async (signal) => {
      const data = JSON.parse(signal.data);

      switch (signal.type) {
        case "offer":
          await handleOffer(signal.fromUserId, data);
          break;
        case "answer":
          await handleAnswer(signal.fromUserId, data);
          break;
        case "ice-candidate":
          await handleIceCandidate(signal.fromUserId, data);
          break;
      }

      await deleteSignal({ signalId: signal._id });
    });
  }, [signals, handleOffer, handleAnswer, handleIceCandidate, deleteSignal]);

  const cleanup = useCallback(() => {
    peersRef.current.forEach((peer) => {
      peer.connection.close();
    });
    peersRef.current.clear();
    setPeers(new Map());
  }, []);

  return {
    peers,
    createOffer,
    cleanup,
  };
}
