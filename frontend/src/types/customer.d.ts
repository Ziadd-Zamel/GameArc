/* Customers are users with role USER. */

declare type Customer = ApiUser;

/** The customers list filter in the URL (?status=). */
declare type CustomerStatus = "active" | "blocked";
