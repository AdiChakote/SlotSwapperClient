const EventCard = ({ event, onToggleSwappable }) => {
  return (
    <div className="bg-white shadow-md p-4 rounded mb-4 flex justify-between items-center">
      <div>
        <h3 className="font-semibold text-lg">{event.title}</h3>
        <p className="text-gray-500">
          {new Date(event.startTime).toLocaleString()} -{" "}
          {new Date(event.endTime).toLocaleString()}
        </p>
        <p className="text-sm mt-1">
          Status:{" "}
          <span
            className={
              event.status === "SWAPPABLE" ? "text-green-600" : "text-gray-600"
            }
          >
            {event.status}
          </span>
        </p>
      </div>
      {event.status === "BUSY" && (
        <button
          onClick={() => onToggleSwappable(event.id)}
          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded"
        >
          Make Swappable
        </button>
      )}
    </div>
  );
};

export default EventCard;
