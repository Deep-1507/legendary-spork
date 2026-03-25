import { useEffect, useState } from "react";

function SessionTimer() {
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    let interval;

    interval = setInterval(async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/session-status"
        );

        const data = await response.json();

        if (data.remainingTime !== undefined) {
          setTimeRemaining(
            Math.max(
              0,
              Math.floor(data.remainingTime)
            )
          );

          setActive(data.active);
        }
      } catch (error) {
        console.error(error);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="attendance-card">
      <h2>Session Timer</h2>

      {active ? (
        <p>
          Time Remaining:{" "}
          <strong>
            {formatTime(timeRemaining)}
          </strong>
        </p>
      ) : (
        <p>Session not active</p>
      )}
    </div>
  );
}

export default SessionTimer;