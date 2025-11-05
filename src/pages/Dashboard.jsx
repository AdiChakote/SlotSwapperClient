import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { io } from "socket.io-client";

const Dashboard = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState("");
  const [date, setDate] = useState(new Date());
  const [loadingToggle, setLoadingToggle] = useState(false);

  // Fetch user's events safely
  const fetchEvents = async () => {
    try {
      const res = await axios.get("/api/events", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = Array.isArray(res.data) ? res.data : res.data.events || [];
      setEvents(data);
      console.log("Fetched events:", data);
    } catch (err) {
      console.error("Error fetching events:", err);
      setEvents([]);
    }
  };

  // Socket setup for real-time updates
  useEffect(() => {
    const socket = io("http://localhost:5000", {
      auth: { token }, // optionally send JWT to backend
    });

    socket.on("eventCreated", () => fetchEvents());
    socket.on("eventUpdated", () => fetchEvents());

    return () => {
      socket.disconnect();
    };
  }, [token]); // re-create socket if token changes

  useEffect(() => {
    fetchEvents();
  }, []);

  // Toggle SWAPPABLE/BUSY status
  const toggleSwappable = async (eventId, currentStatus) => {
    setLoadingToggle(true);
    try {
      const newStatus = currentStatus === "BUSY" ? "SWAPPABLE" : "BUSY";
      await axios.put(
        `/api/events/${eventId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(`Event marked as ${newStatus}`);
      fetchEvents();
    } catch (err) {
      console.error(err);
      setMessage("Failed to update event status");
    } finally {
      setLoadingToggle(false);
    }
  };

  // Filter events for selected date
  const eventsForSelectedDate = events.filter((event) => {
    const eventDate = new Date(event.startTime);
    return (
      eventDate.getFullYear() === date.getFullYear() &&
      eventDate.getMonth() === date.getMonth() &&
      eventDate.getDate() === date.getDate()
    );
  });

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">My Events</h1>
      <button
        className="mb-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition"
        onClick={() => navigate("/create-event")}
      >
        + Create Event
      </button>

      {message && (
        <div className="mb-4 p-2 bg-blue-100 text-blue-800 rounded">
          {message}
        </div>
      )}

      {/* Calendar */}
      <div className="mb-6">
        <Calendar onChange={setDate} value={date} />
      </div>

      {/* Events for selected date */}
      {eventsForSelectedDate.length === 0 ? (
        <p>No events found for selected date.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {eventsForSelectedDate.map((event) => (
            <div
              key={event.id}
              className="p-4 border rounded flex flex-col justify-between"
            >
              <div>
                <h2 className="font-semibold text-lg">{event.title}</h2>
                <p>
                  {new Date(event.startTime).toLocaleString()} -{" "}
                  {new Date(event.endTime).toLocaleString()}
                </p>
                <p>
                  Status: <span className="font-medium">{event.status}</span>
                </p>
              </div>
              {event.status !== "SWAP_PENDING" && (
                <button
                  disabled={loadingToggle}
                  className={`mt-2 px-3 py-1 rounded text-white ${
                    event.status === "BUSY"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  } transition`}
                  onClick={() => toggleSwappable(event.id, event.status)}
                >
                  {event.status === "BUSY" ? "Make Swappable" : "Mark as Busy"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
