import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Common "../types/common";
import TaskTypes "../types/tasks";

module {
  public func createTask(
    tasks : Map.Map<Nat, TaskTypes.Task>,
    counter : List.List<Nat>,
    caller : Principal,
    title : Text,
    description : Text,
    priority : TaskTypes.TaskPriority,
    dueDate : Common.Timestamp,
    assignedTo : Principal,
    now : Common.Timestamp,
  ) : TaskTypes.Task {
    let id = counter.at(0);
    counter.put(0, id + 1);
    let task : TaskTypes.Task = {
      id;
      title;
      description;
      status = #todo;
      priority;
      dueDate;
      assignedTo;
      createdBy = caller;
      createdAt = now;
      updatedAt = now;
    };
    tasks.add(id, task);
    task;
  };

  public func getTask(
    tasks : Map.Map<Nat, TaskTypes.Task>,
    id : Nat,
  ) : ?TaskTypes.Task {
    tasks.get(id);
  };

  public func getTasks(
    tasks : Map.Map<Nat, TaskTypes.Task>,
    caller : Principal,
    isAdmin : Bool,
    filter : TaskTypes.TaskFilter,
    pagination : Common.PaginationParams,
  ) : Common.PaginatedResult<TaskTypes.Task> {
    let filtered = List.fromIter<TaskTypes.Task>(tasks.values()).filter(func(task) {
      let ownerMatch = if (isAdmin) true else Principal.equal(task.assignedTo, caller) or Principal.equal(task.createdBy, caller);
      let statusMatch = switch (filter.status) {
        case (?s) { s == task.status };
        case null { true };
      };
      let priorityMatch = switch (filter.priority) {
        case (?p) { p == task.priority };
        case null { true };
      };
      let assignedMatch = switch (filter.assignedTo) {
        case (?a) { Principal.equal(a, task.assignedTo) };
        case null { true };
      };
      ownerMatch and statusMatch and priorityMatch and assignedMatch;
    });
    let total = filtered.size();
    let items = filtered.sliceToArray(pagination.offset, pagination.offset + pagination.limit);
    { items; total; offset = pagination.offset; limit = pagination.limit };
  };

  public func updateTask(
    tasks : Map.Map<Nat, TaskTypes.Task>,
    id : Nat,
    caller : Principal,
    isAdmin : Bool,
    title : Text,
    description : Text,
    status : TaskTypes.TaskStatus,
    priority : TaskTypes.TaskPriority,
    dueDate : Common.Timestamp,
    assignedTo : Principal,
    now : Common.Timestamp,
  ) : ?TaskTypes.Task {
    switch (tasks.get(id)) {
      case (?existing) {
        if (not isAdmin and not Principal.equal(existing.createdBy, caller) and not Principal.equal(existing.assignedTo, caller)) {
          return null;
        };
        let updated : TaskTypes.Task = {
          existing with
          title;
          description;
          status;
          priority;
          dueDate;
          assignedTo;
          updatedAt = now;
        };
        tasks.add(id, updated);
        ?updated;
      };
      case null { null };
    };
  };

  public func deleteTask(
    tasks : Map.Map<Nat, TaskTypes.Task>,
    id : Nat,
    caller : Principal,
    isAdmin : Bool,
  ) : Bool {
    switch (tasks.get(id)) {
      case (?existing) {
        if (not isAdmin and not Principal.equal(existing.createdBy, caller)) {
          return false;
        };
        tasks.remove(id);
        true;
      };
      case null { false };
    };
  };

  public func markComplete(
    tasks : Map.Map<Nat, TaskTypes.Task>,
    id : Nat,
    caller : Principal,
    isAdmin : Bool,
    now : Common.Timestamp,
  ) : ?TaskTypes.Task {
    switch (tasks.get(id)) {
      case (?existing) {
        if (not isAdmin and not Principal.equal(existing.assignedTo, caller) and not Principal.equal(existing.createdBy, caller)) {
          return null;
        };
        let updated : TaskTypes.Task = { existing with status = #completed; updatedAt = now };
        tasks.add(id, updated);
        ?updated;
      };
      case null { null };
    };
  };
};
