// import logo from "./logo.svg";
// import "./App.css";

import React, { Component } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./legacy-pages/user/Login";
import Signup from "./legacy-pages/user/Signup";

import Main from "./legacy-pages/main/Main";
import Search from "./legacy-pages/search/Search";
import MyWait from "./legacy-pages/my-wait/MyWait";
import Liked from "./legacy-pages/liked/Liked";
import Etc from "./legacy-pages/etc/Etc";
import EtcMyWait from "./legacy-pages/etc/EtcMyWait";
import EtcReview from "./legacy-pages/etc/EtcReview";

import Alarm from "./legacy-pages/alarm/Alarm";
import SearchResult from "./legacy-pages/search/SearchResult";
import Store from "./legacy-pages/store/Store";
import MenuBar from "./component/MenuBar";
import Calendar from "./component/Calendar";

class App extends Component {
  render() {
    const user = JSON.parse(window.sessionStorage.getItem("user"));
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<Main user={user} />} />
          <Route exact path="/search" element={<Search />} />
          <Route path="/my-wait/*" element={<MyWait user={user} />} />
          <Route path="/liked" element={<Liked user={user} />} />
          <Route path="/etc" element={<Etc user={user} />} />
          <Route path="/etc/my-wait/*" element={<EtcMyWait />} />
          <Route path="/etc/review" element={<EtcReview />} />
          <Route path="/alarm" element={<Alarm />} />
          <Route path="/store/*" element={<Store />} />
          <Route path="/search/:keyword" element={<SearchResult />} />
        </Routes>
        <MenuBar />
      </Router>
    );
  }
}

export default App;
