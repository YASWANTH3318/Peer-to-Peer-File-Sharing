var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
  return new bootstrap.Tooltip(tooltipTriggerEl)
});
function updateTooltip() {
  new bootstrap.Tooltip(document.querySelector('#copyid'),{
      title: `<em>Your ID is </em><b>${localStorage.id}</b>`,
      html: true
  });
}
updateTooltip();
function coppied(element) {
    element.style = "background-color: #1ECD97;";
    element.innerHTML = `<i class="bi bi-clipboard-check" style="color: white;"></i></button>`;
    setTimeout(() => {
        element.innerHTML = `<i class="bi bi-clipboard"></i>`;
        element.style = "";
    }, 500);
}

var modal = document.getElementById("popup-modal");

function changeModal(data) {
  let innerHTML = `<h2>${data.title}</h2>
  <p>${data.body}</p>`

  if (data.confirm)
    innerHTML += `<div class="button">
        <button class="deny" onclick="denial()">Deny</button>
        <button class="accept" onclick="accepting()">Accept</button>
      </div>`;
  modal.firstElementChild.innerHTML = innerHTML;
  modal.hidden = false;
}

let file_Input = document.querySelector('.file-input');
let droparea = document.querySelector('.file-drop-area');

file_Input.addEventListener('dragenter', function() {
  droparea.classList.add('is-active');
});
file_Input.addEventListener('click', function() {
  droparea.classList.add('is-active');
});


file_Input.addEventListener('dragleave', function() {
  droparea.classList.remove('is-active');
});
file_Input.addEventListener('blur', function() {
  droparea.classList.remove('is-active');
});
file_Input.addEventListener('drop', function() {
  droparea.classList.remove('is-active');
});


file_Input.addEventListener('change', function() {
  var filesCount = this.files.length;
  let textContainer = this.previousElementSibling;
  if (filesCount === 1) {
  
    var fileName = this.value.split('\\').pop();
    textContainer.innerText = fileName;
  } else {
   
    textContainer.innerText=filesCount + ' files selected';
  }
});
const keyMaterial = window.crypto.subtle.generateKey(
  {
      name: "AES-GCM",
      length: 256
  },
  true,
  ["encrypt", "decrypt"]
);

async function encryptFile(file) {
  const key = await keyMaterial;
  const iv = window.crypto.getRandomValues(new Uint8Array(12)); 

  const fileData = await file.arrayBuffer();

  const encryptedContent = await window.crypto.subtle.encrypt(
      {
          name: "AES-GCM",
          iv: iv
      },
      key,
      fileData
  );

  return { encryptedContent, iv };
}

async function decryptFile(encryptedContent, iv) {
  const key = await keyMaterial;
  const decryptedContent = await window.crypto.subtle.decrypt(
      {
          name: "AES-GCM",
          iv: iv
      },
      key,
      encryptedContent
  );
  return decryptedContent;
}


document.getElementById('Send').addEventListener('click', async function () {
  const fileInput = document.getElementById('file');
  if (fileInput.files.length === 0) {
      alert('Please choose a file to send.');
      return;
  }

  const file = fileInput.files[0];
  const { encryptedContent, iv } = await encryptFile(file);


  sendEncryptedFile(encryptedContent, iv); 
});


function onFileReceived(encryptedContent, iv) {
  decryptFile(encryptedContent, iv).then((decryptedFile) => {
      const blob = new Blob([decryptedFile]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "decrypted_file";
      a.click();
  }).catch(err => {
      console.error("Decryption failed", err);
  });
}