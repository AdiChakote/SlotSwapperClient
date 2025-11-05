import React, { useEffect, useState, useContext, useCallback } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { io } from "socket.io-client";
import debounce from "lodash.debounce";

const Requests = () => {
  const { token } = useContext(AuthContext);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch all requests
  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("/api/swap-requests", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIncoming(res.data.incoming || []);
      setOutgoing(res.data.outgoing || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch swap requests");
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Debounce fetchRequests for socket events
  const debouncedFetch = useCallback(debounce(fetchRequests, 500), [
    fetchRequests,
  ]);

  // Socket setup
  useEffect(() => {
    const socket = io("http://localhost:5000", {
      auth: { token },
    });

    socket.on("swapRequestCreated", debouncedFetch);
    socket.on("swapRequestUpdated", debouncedFetch);

    return () => {
      socket.disconnect();
      debouncedFetch.cancel();
    };
  }, [token, debouncedFetch]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Accept or reject swap
  const handleResponse = async (requestId, accept) => {
    setLoading(true);
    setMessage("");
    try {
      await axios.post(
        `/api/swap-response/${requestId}`,
        { accept },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(accept ? "Swap accepted!" : "Swap rejected!");
      fetchRequests();
    } catch (err) {
      console.error(err);
      setMessage("Failed to respond to swap request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Swap Requests</h1>

      {message && (
        <div className="mb-4 p-2 bg-blue-100 text-blue-800 rounded">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 p-2 bg-red-100 text-red-800 rounded">{error}</div>
      )}
      {loading && <p className="mb-4 text-gray-600">Loading...</p>}

      {/* Incoming Requests */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Incoming Requests</h2>
        {incoming.length === 0 ? (
          <p>No incoming requests</p>
        ) : (
          incoming.map((req) => (
            <div
              key={req.id}
              className="p-4 border rounded mb-2 flex flex-col md:flex-row md:justify-between md:items-center"
            >
              <div>
                <p>
                  <span className="font-semibold">{req.requesterName}</span>{" "}
                  wants to swap:
                </p>
                <p>
                  Their slot:{" "}
                  <span className="font-medium">{req.theirSlotTitle}</span>
                </p>
                <p>
                  Your slot:{" "}
                  <span className="font-medium">{req.mySlotTitle}</span>
                </p>
              </div>
              <div className="mt-2 md:mt-0 flex gap-2">
                <button
                  className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition disabled:opacity-50"
                  onClick={() => handleResponse(req.id, true)}
                  disabled={loading}
                >
                  Accept
                </button>
                <button
                  className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition disabled:opacity-50"
                  onClick={() => handleResponse(req.id, false)}
                  disabled={loading}
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Outgoing Requests */}
      <div>
        <h2 className="text-xl font-semibold mb-2">Outgoing Requests</h2>
        {outgoing.length === 0 ? (
          <p>No outgoing requests</p>
        ) : (
          outgoing.map((req) => (
            <div
              key={req.id}
              className="p-4 border rounded mb-2 flex justify-between"
            >
              <p>
                Requested swap with{" "}
                <span className="font-semibold">{req.responderName}</span>: Your
                slot <span className="font-medium">{req.mySlotTitle}</span> for
                their slot{" "}
                <span className="font-medium">{req.theirSlotTitle}</span>
              </p>
              <span className="font-semibold">{req.status}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Requests;
