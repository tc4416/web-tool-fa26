// import { createClient } from 'npm:@supabase/supabase-js@2'
const database = supabase.createClient(
  "https://pvqefdlzijkhafzrmsmy.supabase.co",
  "sb_publishable_AojvX0eJD2nPIKO8SUbPxQ_aDxOHEAV",
);

//authenticatiomn
let myUser = null;

async function showLogs() {
  let { data, error } = await database.from("tool-list").select();
  if (error) {
    console.log(error);
    return;
  }
  let logsBox = document.getElementById("logs");
  logsBox.innerHTML = "<p> </p>"; // clear old entries
  document.querySelectorAll(".toolImage").forEach((el) => el.remove());

  data.forEach((row) => {
    let entry = document.createElement("p");
    let status = row.have ? "has" : "needs";
    let nameSpan = document.createElement("span");
    let contactInfo = document.getElementById("contactInfo");
    nameSpan.textContent = row.name;
    // nameSpan.title = row.email; // shows the email on hover
    nameSpan.className = "logName";
    if (row.have) {
      nameSpan.classList.add("blue");
    } else {
      nameSpan.classList.add("red");
    }

    nameSpan.addEventListener("mouseenter", (ev) => {
      let contactInfoText = (document.getElementById(
        "contactInfoText",
      ).textContent = "contact: " + row.email);

      contactInfo.style.left = ev.clientX + 10 + "px";
      contactInfo.style.top = ev.clientY + 10 + "px";
      contactInfo.show();
    });
    nameSpan.addEventListener("mouseleave", () => {
      contactInfo.close();
    });

    entry.appendChild(nameSpan);
    entry.append(" " + status + " " + row.quantity + " " + row.toolName);

    //delete option for user
    if (myUser && row.user_id === myUser.id) {
      let del = document.createElement("button");
      del.textContent = "delete";
      del.className = "deleteButton";
      del.addEventListener("click", async (ev) => {
        ev.stopPropagation(); // don't open the add-tool popup
        await database.from("tool-list").delete().eq("id", row.id);
        await showLogs();
      });
      entry.appendChild(del);
    }
    logsBox.appendChild(entry);

    //display image for all tool
    if (row.imageURL && row.have) {
      //   showImages(row.imageURL, row.toolName);
      showImages(row);
    }
  });
}

async function uploadFile(file_path, file) {
  const { data, error } = await database.storage
    .from("tool-images")
    .upload(file_path, file);
  if (error) {
    console.log(error);
    imagePath = null;
    // Handle error
  } else {
    console.log(file_path + " successfully uploadede!");
    // Handle success
  }
}

async function showImages(row) {
  //row
  let imageUrl = row.imageURL;
  let toolName = row.toolName;

  let img = document.createElement("img");

  let { data: imageData, error } = database.storage
    .from("tool-images")
    .getPublicUrl(imageUrl);
  console.log(imageData.publicUrl);
  img.src = imageData.publicUrl;
  let w = Math.floor(Math.random() * (180 - 120 + 1) + 120);

  img.style.width = w + "px";
  img.style.height = "auto"; // Keeps original aspect ratio
  img.style.position = "absolute";
  console.log(toolName);

  img.classList.add("multiply");
  img.classList.add("toolImage");
  let canvas = document.getElementById("mainCanvas");
  console.log(canvas.offsetWidth);

  let logbox = document.getElementById("logs");

  let minLeft = logbox.offsetLeft + logbox.offsetWidth;
  let maxLeft = canvas.offsetWidth - w;
  let maxTop = canvas.offsetHeight - w;
  img.style.left = minLeft + Math.random() * (maxLeft - minLeft) + "px";
  img.style.top = Math.random() * maxTop + "px";

  let itemInfo = document.getElementById("itemInfo");

  img.addEventListener("mouseenter", (ev) => {
    let itemInfoText = (document.getElementById("itemInfoText").textContent =
      row.toolName +
      "\n" +
      row.name +
      " have " +
      row.quantity +
      "\n" +
      "contact: " +
      row.email);

    itemInfo.style.left = ev.clientX + 10 + "px";
    itemInfo.style.top = ev.clientY + 10 + "px";
    itemInfo.show();
  });
  img.addEventListener("mouseleave", () => {
    itemInfo.close();
  });

  img.draggable = false; // stop the browser's own image drag
  img.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    let offsetX = ev.clientX - img.offsetLeft;
    let offsetY = ev.clientY - img.offsetTop;
    canvas.appendChild(img); // bring it to the front
    img.setPointerCapture(ev.pointerId);
    img.onpointermove = (e) => {
      img.style.left = e.clientX - offsetX + "px";
      img.style.top = e.clientY - offsetY + "px";
    };
    img.onpointerup = () => (img.onpointermove = null);
  });

  // make the picture unclickable
  img.addEventListener("click", (ev) => {
    ev.stopPropagation(); // don't open the add-tool popup
  });

  canvas.appendChild(img);
}

window.onload = async () => {
  console.log("Everything on the page is fully loaded!");

  let info = document.getElementById("info");
  let infoButton = document.getElementById("infoButton");
  infoButton.addEventListener("click", (ev) => {
    infoButton.classList.remove("pulse");
    document.getElementById("loginButton").classList.add("pulse");
    info.showModal();

    // info.style.left = ev.clientX+ "px";
    // info.style.top =ev.clientY + "px";
  });

  //form popup
  let popup = document.getElementById("popup");
  let canvas = document.getElementById("mainCanvas");
  canvas.addEventListener("click", (ev) => {
    document.getElementById("loginNotice").style.display = myUser
      ? "none"
      : "block";
    document.getElementById("formContent").style.display = myUser
      ? "flex"
      : "none";
    popup.showModal();

    //make sure it pop up window doesnt go over the page
    let maxLeft = window.innerWidth - popup.offsetWidth;
    let maxTop = window.innerHeight - popup.offsetHeight;

    popup.style.left = Math.min(ev.clientX, maxLeft) + "px";
    popup.style.top = Math.min(ev.clientY, maxTop) + "px";

    document.getElementById("email").value = myUser ? myUser.email : "";
  });

  let clearFileBtn = document.getElementById("clearFileBtn");
  clearFileBtn.addEventListener("click", () => {
    let toolPic = document.getElementById("toolPic");
    toolPic.value = ""; // Clears the selected file(s))
  });
  // get submited data
  let submit = document.getElementById("submitButton");
  submit.addEventListener("click", async () => {
    // Upload image to supabase bucket
    let toolPic = document.getElementById("toolPic").files[0];
    let imagePath = null;
    //renaming path so that not messy
    if (toolPic) {
      imagePath = Date.now() + "-" + document.getElementById("toolname").value;
      await uploadFile(imagePath, toolPic);
    }

    //upload the info to supabase table
    let { error } = await database.from("tool-list").insert({
      name: document.getElementById("yourName").value,
      email: document.getElementById("email").value,
      toolName: document.getElementById("toolname").value,
      quantity: document.getElementById("quantity").value,
      have: document.getElementById("Ihave").checked,
      need: document.getElementById("INeed").checked,
      imageURL: imagePath,
    });

    if (error) {
      console.log(uploadError);
      imagePath = null;
      // Handle error
    }
    //reset all field
    document.getElementById("toolPic").value = "";
    document.getElementById("yourName").value = "";
    document.getElementById("toolname").value = "";
    document.getElementById("quantity").value = "1"; // a <select>, so reset to the first option
    document.getElementById("toolPic").value = "";

    await showLogs();

    popup.close();
  });

  //   document
  //     .getElementById("closeButton")
  //     .addEventListener("click", () => popup.close());
  //close button dor all dialog
  document
    .querySelectorAll(".closeButton")
    .forEach((btn) =>
      btn.addEventListener("click", () => btn.closest("dialog").close()),
    );

  // click outside any popup to close it
  document.querySelectorAll("dialog").forEach((d) =>
    d.addEventListener("click", (ev) => {
      let r = d.getBoundingClientRect();
      let outside =
        ev.clientX < r.left ||
        ev.clientX > r.right ||
        ev.clientY < r.top ||
        ev.clientY > r.bottom;
      if (ev.target === d && outside) d.close();
    }),
  );

  //  -------------------

  // check if already logged in (Supabase remembers it)
  let { data: sessionData } = await database.auth.getSession();
  myUser = sessionData.session ? sessionData.session.user : null;

  let loginButton = document.getElementById("loginButton");
  if (myUser) loginButton.textContent = "logout";

  // click login: open popup, or log out if already logged in
  loginButton.addEventListener("click", async () => {
    document.getElementById("loginButton").classList.remove("pulse");
    if (myUser) {
      await database.auth.signOut();
      location.reload();
    } else {
      document.getElementById("login").showModal();
    }
  });

  // log in
  document.getElementById("loginSubmit").addEventListener("click", async () => {
    let { data, error } = await database.auth.signInWithPassword({
      email: document.getElementById("loginEmail").value,
      password: document.getElementById("loginPass").value,
    });
    if (error) return alert(error.message);
    location.reload();
  });

  // sign up
  document
    .getElementById("signupSubmit")
    .addEventListener("click", async () => {
      let { data, error } = await database.auth.signUp({
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPass").value,
      });
      if (error) return alert(error.message);
      location.reload();
    });
  //  -------------------

  await showLogs();
  //   await showImages();
};
