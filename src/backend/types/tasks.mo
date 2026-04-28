import Common "common";

module {
  public type TaskStatus = { #todo; #inProgress; #completed };
  public type TaskPriority = { #low; #medium; #high };

  public type Task = {
    id : Common.EntityId;
    title : Text;
    description : Text;
    status : TaskStatus;
    priority : TaskPriority;
    dueDate : Common.Timestamp;
    assignedTo : Common.UserId;
    createdBy : Common.UserId;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type TaskFilter = {
    status : ?TaskStatus;
    priority : ?TaskPriority;
    assignedTo : ?Common.UserId;
  };
};
