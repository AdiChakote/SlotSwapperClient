import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const Marketplace = () => {
  const { token } = useContext(AuthContext);
  const [slots, setSlots] = useState([]);
  const [mySwappableSlots, setMySwappableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedMySlot, setSelectedMySlot] = useState(null);
  const [message, setMessage] = useState("");

  // Fetch all swappable slots
  const fetchSwappableSlots = async () => {
    try {
      const res = await axios.get("/api/swappable-slots", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSlots(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch my SWAPPABLE slots
  const fetchMySwappableSlots = async () => {
    try {
      const res = await axios.get("/api/events", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const swappable = res.data.filter((e) => e.status === "SWAPPABLE");
      setMySwappableSlots(swappable);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSwappableSlots();
    fetchMySwappableSlots();
  }, []);

  // Handle swap request
  const handleRequestSwap = async () => {
    if (!selectedMySlot || !selectedSlot) {
      setMessage("Please select your slot and a slot to swap with.");
      return;
    }

    try {
      await axios.post(
        "/api/swap-request",
        {
          mySlotId: selectedMySlot,
          theirSlotId: selectedSlot,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("Swap request sent!");
      fetchSwappableSlots(); // refresh
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.error || "Failed to send swap request");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Marketplace</h1>

      {message && (
        <div className="mb-4 p-2 bg-blue-100 text-blue-800 rounded">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {slots.map((slot) => (
          <div
            key={slot.id}
            className="p-4 border rounded shadow hover:shadow-lg transition cursor-pointer"
            onClick={() => setSelectedSlot(slot.id)}
          >
            <h2 className="font-semibold">{slot.title}</h2>
            <p>
              {new Date(slot.startTime).toLocaleString()} -{" "}
              {new Date(slot.endTime).toLocaleString()}
            </p>
            <p>Owner ID: {slot.ownerId}</p>
            {selectedSlot === slot.id && (
              <p className="text-green-600 font-semibold">Selected</p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-2">Your Swappable Slots</h2>
        <select
          className="border p-2 rounded w-full"
          value={selectedMySlot || ""}
          onChange={(e) => setSelectedMySlot(Number(e.target.value))}
        >
          <option value="">Select your slot to offer</option>
          {mySwappableSlots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {slot.title} ({new Date(slot.startTime).toLocaleString()} -{" "}
              {new Date(slot.endTime).toLocaleString()})
            </option>
          ))}
        </select>
      </div>

      <button
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        onClick={handleRequestSwap}
      >
        Send Swap Request
      </button>
    </div>
  );
};

export default Marketplace;
