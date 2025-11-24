import { Outlet } from "react-router-dom";
import { useNotifications } from "../hooks/useNotifications";
import { useState } from "react";

export default function DashboardLayout() {
  const { notifs, removeNotification } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      {notifs.length > 0 && (
        <div className="fixed top-20 right-6 z-50">
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition relative"
            >
              🔔
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-2 py-0.5 font-bold">
                {notifs.length}
              </span>
            </button>

            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 max-h-96 overflow-y-auto">
                <div className="p-3 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="font-bold text-gray-800">Notifications</h3>
                  <button
                    onClick={() => setShowNotifs(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>
                <div className="divide-y divide-gray-100">
                  {notifs.map((notif, idx) => (
                    <div
                      key={idx}
                      className="p-3 hover:bg-gray-50 transition group"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">
                            {notif.message}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(notif.date).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={() => removeNotification(idx)}
                          className="text-gray-400 hover:text-red-500 ml-2 opacity-0 group-hover:opacity-100 transition"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
