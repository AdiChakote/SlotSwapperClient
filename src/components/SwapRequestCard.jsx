const SwapRequestCard = ({ request, onRespond }) => {
  return (
    <div className="bg-white shadow-md p-4 rounded mb-4 flex justify-between items-center">
      <div>
        <p>
          <span className="font-semibold">{request.requesterName}</span> wants
          to swap
          <span className="ml-1 font-semibold">
            {request.theirSlotTitle}
          </span>{" "}
          with your slot
          <span className="ml-1 font-semibold">{request.mySlotTitle}</span>.
        </p>
      </div>
      <div className="flex space-x-2">
        <button
          onClick={() => onRespond(request.id, true)}
          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded"
        >
          Accept
        </button>
        <button
          onClick={() => onRespond(request.id, false)}
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
        >
          Reject
        </button>
      </div>
    </div>
  );
};

export default SwapRequestCard;
