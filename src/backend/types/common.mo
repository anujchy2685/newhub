module {
  public type UserId = Principal;
  public type Timestamp = Int;
  public type EntityId = Nat;

  public type PaginationParams = {
    offset : Nat;
    limit : Nat;
  };

  public type PaginatedResult<T> = {
    items : [T];
    total : Nat;
    offset : Nat;
    limit : Nat;
  };
};
