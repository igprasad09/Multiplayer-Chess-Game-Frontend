import toast from "react-hot-toast";

const ChallengeToast = ({ t, challenge, onAccept, onReject }) => {
  return (
    <div
      className={`${
        t.visible ? "animate-custom-enter" : "animate-custom-leave"
      } max-w-md w-full bg-white shadow-xl rounded-xl pointer-events-auto flex ring-1 ring-black/5`}
    >
      <div className="flex-1 p-4">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="h-11 w-11 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
              {challenge.username?.charAt(0)?.toUpperCase() || "P"}
            </div>
          </div>

          {/* Challenge details */}
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">
              {challenge.username}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Invited you to play a chess game!
            </p>

            {/* Actions */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => {
                  onAccept(challenge);
                  toast.dismiss(t.id);
                }}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700"
              >
                Accept
              </button>

              <button
                onClick={() => {
                  onReject(challenge);
                  toast.dismiss(t.id);
                }}
                className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Close */}
      <button
        onClick={() => toast.dismiss(t.id)}
        className="px-3 text-gray-400 hover:text-gray-700"
      >
        ✕
      </button>
    </div>
  );
};

export default ChallengeToast;