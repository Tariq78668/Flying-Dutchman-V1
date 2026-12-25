// =====================================================================================================
// Some sample API functions for the Flying Dutchman data base.
// =====================================================================================================
// Author: Lars Oestreicher, 2018
//
// Adapted from a mySQL data base.
//
// We use (global) variables to store the data: DB (DBLoaded.js) for the users and their accounts, and
// DB2 (Beverages.js) for the beverages. This is not generally advisable, but has the advantage that the
// data is easy to access through simple APIs.
//

const LOGIN_KEY = "loggedin";
const MANAGER = "0"; // the value of "credentials" for people who work at the bar

function allUserNames() {
  return DB.users.map((user) => user.username);
}

function findUser(userName) {
  return DB.users.find((user) => user.username === userName);
}

function findAccount(userName) {
  const user = findUser(userName);
  return user && DB.account.find((account) => account.user_id === user.user_id);
}

// =====================================================================================================
// Returns an array with some specific details about a selected user name (not the first name/last name).
// It also adds the current account status from another table. Returns null if there is no such user.
//
function userDetails(userName) {
  const user = findUser(userName);
  if (!user) {
    return null;
  }

  const account = findAccount(userName);
  return [
    user.user_id,
    user.username,
    user.first_name,
    user.last_name,
    user.email,
    account && account.creditSEK,
  ];
}

// =====================================================================================================
// This function will change the credit amount in the user's account. Note that the amount given as argument
// is the new balance and not the changed amount (± balance). Returns false if there is no such account.
//
function changeBalance(userName, newAmount) {
  const account = findAccount(userName);
  if (!account) {
    return false;
  }
  account.creditSEK = newAmount;
  return true;
}

// =====================================================================================================
// Login. NOTE: this only happens in the browser and the user list is part of the page, so it does not
// protect anything. It is fine for a school project, but not for a real bar.
//
function loginUser(username, password) {
  const user = findUser(username);
  if (!user || user.password !== password) {
    return null;
  }

  const result = {
    id: user.user_id,
    username: user.username,
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email,
    creds: user.credentials,
  };
  localStorage.setItem(LOGIN_KEY, JSON.stringify(result));
  return result;
}

function loggedInUser() {
  try {
    return JSON.parse(localStorage.getItem(LOGIN_KEY));
  } catch (error) {
    return null; // something else was stored under this name
  }
}

function logoutUser() {
  localStorage.removeItem(LOGIN_KEY);
}

function isManager(user) {
  return Boolean(user) && user.creds === MANAGER;
}

// =====================================================================================================
// Returns the beverages in the database, with the details that the page needs.
//
function allBeverages() {
  return DB2.spirits.map((spirit) => ({
    nr: spirit.nr,
    name: spirit.name,
    category: spirit.catgegory, // the key is misspelled in the database
    price: Number(spirit.priceinclvat),
  }));
}

// =====================================================================================================
// Returns the name and type of all strong beverages (i.e. all that contain a percentage of alcohol
// higher than the strength given in percent).
//
function allStrongBeverages(strength) {
  return DB2.spirits
    .filter((spirit) => percentToNumber(spirit.alcoholstrength) > strength)
    .map((spirit) => [spirit.name, spirit.catgegory]);
}

// =====================================================================================================
// Lists all beverage types in the database, each of them once.
//
function beverageTypes() {
  return [...new Set(DB2.spirits.map((spirit) => spirit.catgegory))];
}

// =====================================================================================================
// Convenience function to change "xx%" into the percentage as a number.
//
function percentToNumber(percentStr) {
  return parseFloat(percentStr);
}
