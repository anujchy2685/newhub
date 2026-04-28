// Toast utility — thin wrapper around sonner for consistent CRM notifications
import { toast } from "sonner";

export const notify = {
  success: (message: string, description?: string) =>
    toast.success(message, { description }),

  error: (message: string, description?: string) =>
    toast.error(message, { description }),

  info: (message: string, description?: string) =>
    toast.info(message, { description }),

  warning: (message: string, description?: string) =>
    toast.warning(message, { description }),

  taskDeadline: (taskTitle: string, dueIn: string) =>
    toast.warning(`Task due ${dueIn}`, {
      description: taskTitle,
      duration: 8000,
      action: {
        label: "View Tasks",
        onClick: () => {
          window.location.href = "/tasks";
        },
      },
    }),
};

export { toast };
