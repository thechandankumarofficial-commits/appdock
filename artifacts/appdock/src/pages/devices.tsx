import React from "react";
import { Link } from "wouter";
import { useListDevices, useDeleteDevice, usePingDevice } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Smartphone, Trash2, Radio, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Devices() {
  const { data: devices, isLoading } = useListDevices();
  const deleteDevice = useDeleteDevice();
  const pingDevice = usePingDevice();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  function handleDelete(id: number, name: string) {
    if (!window.confirm(`Delete device "${name}"?`)) return;
    deleteDevice.mutate({ deviceId: id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/devices"] });
        toast({ title: "Device deleted" });
      },
    });
  }

  function handlePing(id: number) {
    pingDevice.mutate({ deviceId: id }, {
      onSuccess: () => toast({ title: "Ping sent" }),
    });
  }

  return (
    <div className="p-4 space-y-4">
      <div className="pt-1">
        <h1 className="text-lg font-bold text-gray-900">Devices</h1>
        <p className="text-xs text-gray-500">
          {isLoading ? "Loading..." : `${devices?.length ?? 0} device${devices?.length === 1 ? "" : "s"} registered`}
        </p>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <div className="text-center py-12 text-gray-400 text-sm">Loading...</div>
        ) : !devices?.length ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center shadow-sm">
            <Smartphone className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No devices registered</p>
          </div>
        ) : (
          devices.map((device) => (
            <div key={device.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center gap-3 p-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${device.status === "online" ? "bg-green-50" : "bg-gray-50"}`}>
                  <Smartphone className={`w-5 h-5 ${device.status === "online" ? "text-green-500" : "text-gray-400"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900 text-sm truncate">{device.name}</p>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${device.status === "online" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {device.status === "online" ? "ONLINE" : "OFFLINE"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 truncate">{device.phoneNumber ?? "—"} · {device.model ?? "Unknown model"}</p>
                </div>
                <Link href={`/devices/${device.id}`} className="text-gray-300 hover:text-gray-500">
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
              <div className="flex border-t border-gray-50">
                <button
                  onClick={() => handlePing(device.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-blue-600 hover:bg-blue-50"
                >
                  <Radio className="w-3.5 h-3.5" /> Ping
                </button>
                <div className="w-px bg-gray-50" />
                <button
                  onClick={() => handleDelete(device.id, device.name)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
