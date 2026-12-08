import React from "react";
import {
  FiCheckCircle,
  FiAlertCircle,
  FiClock,
  FiCircle,
  FiXCircle,
} from "react-icons/fi";

export type StatusType =
  | "success"
  | "error"
  | "cancelled"
  | "pending"
  | "default";

interface StatusBadgeProps {
  status: StatusType;
  label: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  className = "",
}) => {
  const statusConfig = {
    success: {
      bgClass: "bg-green-100 dark:bg-green-900",
      textClass: "text-green-800 dark:text-green-200",
      icon: FiCheckCircle,
    },
    error: {
      bgClass: "bg-red-100 dark:bg-red-900",
      textClass: "text-red-800 dark:text-red-200",
      icon: FiAlertCircle,
    },
    pending: {
      bgClass: "bg-yellow-100 dark:bg-yellow-900",
      textClass: "text-yellow-800 dark:text-yellow-200",
      icon: FiClock,
    },
    cancelled: {
      bgClass: "bg-red-100 dark:bg-red-900",
      textClass: "text-red-800 dark:text-red-200",
      icon: FiXCircle,
    },
    default: {
      bgClass: "bg-gray-100 dark:bg-gray-700",
      textClass: "text-gray-800 dark:text-gray-200",
      icon: FiCircle,
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bgClass} ${config.textClass} ${className}`}
    >
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
};
