import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  collection,
  addDoc,
  setDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = id => document.getElementById(id);

let currentUser = null;

// SIGN UP
$("signupForm")?.addEventListener("submit", async e => {
  e.preventDefault();

  const name = $("name").value.trim();
  const email = $("email").value.trim();
  const password = $("password").value;

  try {
    const result = await createUserWithEmailAndPassword(
      auth, email, password
    );

    await setDoc(doc(db, "users", result.user.uid), {
      name,
      email,
      createdAt: serverTimestamp()
    });

    alert("Account created successfully!");
    location.href = "index.html";

  } catch (error) {
    $("authMessage").textContent = error.message;
  }
});

// LOGIN
$("loginForm")?.addEventListener("submit", async e => {
  e.preventDefault();

  try {
    await signInWithEmailAndPassword(
      auth,
      $("email").value.trim(),
      $("password").value
    );

    location.href = "index.html";

  } catch (error) {
    $("authMessage").textContent = error.message;
  }
});

// LOGOUT
$("logoutButton")?.addEventListener("click", async () => {
  await signOut(auth);
  location.href = "login.html";
});

// AUTH STATE
onAuthStateChanged(auth, async user => {
  currentUser = user;

  const authLink = $("authLink");

  if (authLink) {
    authLink.textContent = user ? "Logout" : "Login";

    if (user) {
      authLink.href = "#";
      authLink.onclick = async e => {
        e.preventDefault();
        await signOut(auth);
        location.href = "login.html";
      };
    } else {
      authLink.href = "login.html";
    }
  }

  if (user) {
    const snap = await getDoc(doc(db, "users", user.uid));
    const data = snap.exists() ? snap.data() : {};

    if ($("profileName")) {
      $("profileName").textContent = data.name || "My Profile";
      $("profileEmail").textContent = user.email;
    }

    if ($("publishPost")) $("publishPost").disabled = false;

  } else {
    if ($("publishPost")) $("publishPost").disabled = true;
  }

  loadPosts();
});

// CREATE POST
$("publishPost")?.addEventListener("click", async () => {
  if (!currentUser) {
    alert("Please login before publishing.");
    location.href = "login.html";
    return;
  }

  const content = $("postContent").value.trim();

  if (!content) {
    $("postMessage").textContent = "Please write something first.";
    return;
  }

  try {
    const userSnap = await getDoc(
      doc(db, "users", currentUser.uid)
    );

    const userData = userSnap.exists() ? userSnap.data() : {};

    await addDoc(collection(db, "posts"), {
      userId: currentUser.uid,
      userName: userData.name || currentUser.email,
      content,
      likes: [],
      comments: [],
      createdAt: serverTimestamp()
    });

    $("postContent").value = "";
    $("postMessage").textContent = "Post published successfully!";

  } catch (error) {
    $("postMessage").textContent = error.message;
  }
});

// LOAD POSTS
function loadPosts() {
  const container = $("postsContainer") || $("myPosts");
  if (!container) return;

  const postsQuery = query(
    collection(db, "posts"),
    orderBy("createdAt", "desc")
  );

  onSnapshot(postsQuery, snapshot => {
    container.innerHTML = "";

    const posts = snapshot.docs.filter(post => {
      return !$("myPosts") ||
        post.data().userId === currentUser?.uid;
    });

    if (posts.length === 0) {
      container.innerHTML = "<p>No posts available yet.</p>";
      return;
    }

    posts.forEach(postDoc => {
      const post = postDoc.data();
      const likes = post.likes || [];
      const comments = post.comments || [];
      const liked = likes.includes(currentUser?.uid);

      const card = document.createElement("article");
      card.className = "post";

      const heading = document.createElement("h3");
      heading.textContent = post.userName || "CONNECT User";

      const content = document.createElement("p");
      content.textContent = post.content || "";

      const actions = document.createElement("div");
      actions.className = "post-actions";

      const likeButton = document.createElement("button");
      likeButton.textContent = `${liked ? "Unlike" : "Like"} (${likes.length})`;

      likeButton.onclick = async () => {
        if (!currentUser) {
          alert("Please login first.");
          return;
        }

        const action = liked ? arrayRemove : arrayUnion;

        await updateDoc(doc(db, "posts", postDoc.id), {
          likes: action(currentUser.uid)
        });
      };

      const commentButton = document.createElement("button");
      commentButton.textContent = "Comment";

      commentButton.onclick = async () => {
        if (!currentUser) {
          alert("Please login first.");
          return;
        }

        const message = prompt("Write your comment:");
        if (!message?.trim()) return;

        const userSnap = await getDoc(
          doc(db, "users", currentUser.uid)
        );

        const userData = userSnap.exists() ? userSnap.data() : {};

        await updateDoc(doc(db, "posts", postDoc.id), {
          comments: arrayUnion({
            userId: currentUser.uid,
            userName: userData.name || currentUser.email,
            text: message.trim()
          })
        });
      };

      actions.append(likeButton, commentButton);

      const commentList = document.createElement("div");
      commentList.className = "comment-box";

      comments.forEach(comment => {
        const item = document.createElement("p");
        item.className = "comment";
        item.textContent =
          `${comment.userName}: ${comment.text}`;
        commentList.appendChild(item);
      });

      card.append(heading, content, actions, commentList);
      container.appendChild(card);
    });

  }, error => {
    container.textContent = "Error loading posts: " + error.message;
  });
}
