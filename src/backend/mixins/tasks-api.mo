import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import TaskTypes "../types/tasks";
import ActivityTypes "../types/activity";
import TasksLib "../lib/tasks";
import ActivityLib "../lib/activity";

mixin (
  accessControlState : AccessControl.AccessControlState,
  tasks : Map.Map<Nat, TaskTypes.Task>,
  taskCounter : List.List<Nat>,
  activityLog : List.List<ActivityTypes.ActivityRecord>,
  activityCounter : List.List<Nat>,
) {
  public shared ({ caller }) func createTask(
    title : Text,
    description : Text,
    priority : TaskTypes.TaskPriority,
    dueDate : Common.Timestamp,
    assignedTo : Principal,
  ) : async TaskTypes.Task {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let task = TasksLib.createTask(tasks, taskCounter, caller, title, description, priority, dueDate, assignedTo, now);
    ignore ActivityLib.logActivity(activityLog, activityCounter, "create", #task, task.id, caller, now);
    task;
  };

  public query ({ caller }) func getTask(id : Nat) : async ?TaskTypes.Task {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    switch (TasksLib.getTask(tasks, id)) {
      case (?task) {
        if (isAdmin or Principal.equal(task.assignedTo, caller) or Principal.equal(task.createdBy, caller)) {
          ?task;
        } else { null };
      };
      case null { null };
    };
  };

  public query ({ caller }) func getTasks(
    filter : TaskTypes.TaskFilter,
    offset : Nat,
    limit : Nat,
  ) : async Common.PaginatedResult<TaskTypes.Task> {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    TasksLib.getTasks(tasks, caller, isAdmin, filter, { offset; limit });
  };

  public shared ({ caller }) func updateTask(
    id : Nat,
    title : Text,
    description : Text,
    status : TaskTypes.TaskStatus,
    priority : TaskTypes.TaskPriority,
    dueDate : Common.Timestamp,
    assignedTo : Principal,
  ) : async ?TaskTypes.Task {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let result = TasksLib.updateTask(tasks, id, caller, isAdmin, title, description, status, priority, dueDate, assignedTo, now);
    switch (result) {
      case (?_) { ignore ActivityLib.logActivity(activityLog, activityCounter, "update", #task, id, caller, now) };
      case null {};
    };
    result;
  };

  public shared ({ caller }) func deleteTask(id : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let deleted = TasksLib.deleteTask(tasks, id, caller, isAdmin);
    if (deleted) {
      ignore ActivityLib.logActivity(activityLog, activityCounter, "delete", #task, id, caller, now);
    };
    deleted;
  };

  public shared ({ caller }) func markTaskComplete(id : Nat) : async ?TaskTypes.Task {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let result = TasksLib.markComplete(tasks, id, caller, isAdmin, now);
    switch (result) {
      case (?_) { ignore ActivityLib.logActivity(activityLog, activityCounter, "complete", #task, id, caller, now) };
      case null {};
    };
    result;
  };
};
