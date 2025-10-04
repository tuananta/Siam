class pionModel{
    constructor(nom,imgsrc){
        this.nom =nom;
        this.imgsrc = imgsrc;
        this.angle = 0;
    }
    rotate(direc){
        const angles ={ArrowUp:0, ArrowRight:90,ArrowDown: 180,ArrowLeft: 270};
        if (angles[direc]!==undefined){ 
            this.angle = angles[direc];

        }
    }}
class TableauModel{
    constructor(ligs=7,cols=5){
        this.ligs =ligs;
        this.cols =cols;
        this.cells = Array.from({length:ligs*cols},()=>null);
    }
    getCell(lig,col){
        const ind = lig * this.cols + col;
        return this.cells[ind];
    }
    setCell(lig,col,pion){
        const ind = lig *this.cols+col;
        this.cells[ind] =pion;
    }
    estVide(lig,col){
        return this.getCell(lig,col)==null;
    }
    findVoisin(lig,col){
        const possibDirect = [[-1, 0],[1,0],[0,-1],[0,1]];
        return possibDirect.map(([l,c])=>{
            const newLig = l +lig;
            const newCol = c +col;
            if(newCol >=0 &&newCol <=4 &&newLig>=1&&newLig<=5){
                return{lig:newLig,col:newCol};
            }
            return null;}).filter(Boolean);
    }
}


/////////////// Partie de Vue///////////
class TableauVue{
    constructor(model){
        this.model = model;
        this.tableau = document.getElementById("board");
    }
    poseTab(){
        this.tableau.innerHTML = "";
        this.tableau.style.display = "grid";
        this.tableau.style.gridTemplateColumns = `repeat(${this.model.cols}, 1fr)`;
        this.tableau.style.gridTemplateRows = `repeat(${this.model.ligs}, 1fr)`;
        for(let l=0; l<this.model.ligs ;l++){
            for(let c=0; c<this.model.cols;c++){
                const cell = document.createElement("div");
                cell.dataset.lig = l;
                cell.dataset.col = c;
                this.tableau.appendChild(cell);
            }
        }
    }
    getCellElement(lig,col){
        return this.tableau.querySelector(`[data-lig="${lig}"][data-col="${col}"]`);
    }

    highlightCell(lig, col) {
        const cell =this.getCellElement(lig, col);
        console.log(`Highlighting cell at lig=${lig}, col=${col}`);
        if (cell){cell.classList.add("highlight");}
    }
    highlightDernierPion(lig, col) {
        // this.rmhighlight(); 
        //vừa xóa xong cái các ô hàng xóm hightlight bình thường =))
        const cell = this.getCellElement(lig, col);
        if (cell) {
            cell.classList.add("moved");
        }
    }
    highlightFirstTurnCells(bonCells) {
        this.rmhighlight();
        bonCells.forEach(({ lig, col }) => {
        const cell =this.getCellElement(lig, col);
        if(cell){ cell.classList.add("red-highlight");}
        });
    }
    highlightCellNonVide(lig,col){
        const cell = this.getCellElement(lig,col);
        if(cell) {
        cell.classList.add("no-vide-cell");
        }
    }
    rmhighlight() {
        // console.log("effacer rm.");
        const cells = this.tableau.querySelectorAll(".highlight, .red-highlight, .no-vide-cell");
        cells.forEach((cell) => {
            cell.classList.remove("highlight");
            cell.classList.remove("red-highlight");
            cell.classList.remove("no-vide-cell")
        });
    }
}



///////////////Partie de Control///////////
class Control{
    constructor(){
        this.tableauModel = new TableauModel();
        this.tabVue = new TableauVue(this.tableauModel);
        this.pions = [];
        this.selectedCell = null;
        this.activePion = null;
        this.turnIndicator = document.getElementById("affichage");
        this.player = "elephant";
        this.firstTurn = true;
        this.turnCount = 0;
        this.nbr_elephant = 5;
        this.nbr_rhino = 5;
        this.derSelectedPion = null;
        this.powerPions = 0;

    }
    init(){
        this.tabVue.poseTab();
        this.initPion();
        this.addEvent();
        this.addKeyboardListeners();
        this.updateTurn();
        if (this.firstTurn) {
        const validCells = this.findPositionFirstTurn();
        this.tabVue.highlightFirstTurnCells(validCells);
        }  
    }
    reinit() {
        this.tableauModel = new TableauModel();
        this.tabVue = new TableauVue(this.tableauModel);
        this.pions = [];
        this.selectedCell = null;
        this.activePion = null;
        this.player = "elephant";
        this.firstTurn = true;
        this.turnCount = 0;
        this.nbr_elephant = 5;
        this.nbr_rhino = 5;
        this.init();
    }
    initPion(){
        const imgElephants = [
            "imagesiam/ele1.png",
            "imagesiam/ele2.png",
            "imagesiam/ele3.png",
            "imagesiam/ele4.png",
            "imagesiam/ele5.png"
        ];
        imgElephants.forEach((src,ind) =>{
            const elephant = new pionModel("elephant", src);
            this.pions.push(elephant);
            this.tableauModel.setCell(0,ind,elephant);
            const cell =this.tabVue.getCellElement(0,ind);
            cell.innerHTML =`<img src="${src}" style="width: 100%; height: 100%; object-fit: contain;">`;});
        const imgRhinos = [
            "imagesiam/rhino1.png",
            "imagesiam/rhino2.png",
            "imagesiam/rhino3.png",
            "imagesiam/rhino4.png",
            "imagesiam/rhino5.png"
        ];
        imgRhinos.forEach((src,ind)=>{
            const rhino =new pionModel("rhino",src);
            this.pions.push(rhino);
            this.tableauModel.setCell(6,ind,rhino);
            const cell =this.tabVue.getCellElement(6,ind);
            cell.innerHTML =`<img src="${src}" style="width: 100%; height: 100%; object-fit: contain;">`;
        });
        const imgRocks = [
            "imagesiam/rock.png",
            "imagesiam/rock1.png", 
            "imagesiam/rock2.png"]
            imgRocks.forEach((src,ind)=>{
                const rock = new pionModel("rock",src);
                this.pions.push(rock);
                this.tableauModel.setCell(3,ind+1,rock);
                const cell = this.tabVue.getCellElement(3,ind+1);
                cell.innerHTML =`<img src="${src}" style="width: 100%; height: 100%; object-fit: contain;">`;
            });
    }
    addEvent(){
        const cells = this.tabVue.tableau.querySelectorAll("div");
        cells.forEach((cell)=>{
            cell.addEventListener("click",()=>{
                const lig = parseInt(cell.dataset.lig);
                const col = parseInt(cell.dataset.col);
                console.log(`Click ô tại hàng=${lig}, cột=${col}`); 
                this.ctrlCellClick(lig,col);
            });
        });
    }
    ctrlCellClick(lig, col) {
        const cell = this.tableauModel.getCell(lig, col);
        // Kiểm tra lượt đầu tiên
        if (this.firstTurn) {
            if (this.ctrlPremierTurn(lig, col, cell)) return;
        }
        if (this.selectedCell && this.selectedCell.lig === lig && this.selectedCell.col === col) {
            this.selectedCell = null;
            this.activePion = null;
            this.tabVue.rmhighlight(); 
            return;
        }
        // Xử lý chọn quân cờ nếu chưa chọn
        if (!this.selectedCell) {
            if (this.ctrlSelection(lig, col, cell)){
                if (this.derSelectedPion) {
                    const { lig: lastLig, col: lastCol } = this.derSelectedPion;
                    this.tabVue.highlightDernierPion(lastLig, lastCol);
                }
            } return;
        }
        if (this.derSelectedPion) {
            const { lig: lastLig, col: lastCol } = this.derSelectedPion;
            const lastCell = this.tabVue.getCellElement(lastLig, lastCol);
            if (lastCell) {
                lastCell.classList.remove("moved"); 
            }
        }
        // Xử lý khi đã chọn quân cờ
        if (this.selectedCell) {
            if (this.ctrlPush(lig, col, cell)){
                this.derSelectedPion = { lig: this.selectedCell.lig, col: this.selectedCell.col };
                this.tabVue.highlightDernierPion(this.derSelectedPion.lig, this.derSelectedPion.col);
                return;

            }  
            if (this.ctrlMove(lig, col)){
                this.derSelectedPion = { lig: lig, col: col };
                this.tabVue.highlightDernierPion(this.derSelectedPion.lig, this.derSelectedPion.col);
                return;
            }      
        }
    }
    ctrlPremierTurn(lig, col, cell) {
        const validCells = this.findPositionFirstTurn(); 
        this.tabVue.highlightFirstTurnCells(validCells);
        if (cell && cell.nom === this.player) {
            this.selectedCell = { lig, col };
            this.activePion = cell;
            return true; 
        }
        const isValidFirstTurnCell = validCells.some(val =>val.lig=== lig &&val.col=== col);
        // t nghĩ ở đây có vde vì dù là ấn ngoài phạm vị đỏ vẫn được
        if (isValidFirstTurnCell && this.selectedCell) {
            const pion = this.activePion;
            this.tableauModel.setCell(lig, col, pion);
            this.tableauModel.setCell(this.selectedCell.lig, this.selectedCell.col, null);
            const cellElement = this.tabVue.getCellElement(lig, col);
            const prevCell = this.tabVue.getCellElement(this.selectedCell.lig, this.selectedCell.col);
            if (prevCell) prevCell.innerHTML="";
            if (cellElement) {
                cellElement.innerHTML=`<img src="${pion.imgsrc}" style="width: 100%; height: 100%; object-fit: contain;">`;
            }
            this.selectedCell =null;
            this.turnCount++;
            this.switchPlayer();
            if (this.turnCount ===2) {
                this.firstTurn =false; 
                this.tabVue.rmhighlight();
            }
            return true; 
        }
        return false; 
    }
    ctrlSelection(lig, col, cell) {
        if (cell && cell.nom === this.player) {
            this.selectedCell = { lig, col };
             // Lưu tọa độ ô khởi hành
            this.activePion = cell;         
             // Ghi nhớ quân cờ được chọn
    
            // Highlight các ô có thể di chuyển
            const voisins = this.tableauModel.findVoisin(lig, col);
            console.log("Voisins:", voisins);
            // this.tabVue.rmhighlight(); // cái này có tác dụng gì?
            voisins.forEach(v => {
                if (this.tableauModel.estVide(v.lig, v.col)) {
                    this.tabVue.highlightCell(v.lig, v.col); }
                else{this.tabVue.highlightCellNonVide(v.lig,v.col);}
            });
            return true; 
        } return false; 
    }
    ctrlPush(lig, col, cell) {
        const direction = this.activePion.angle; 
        // Hướng của quân cờ bắt đầu hành động đẩy
        const voisins = this.tableauModel.findVoisin(this.selectedCell.lig, this.selectedCell.col); 
        // lấy hàng xóm từ ô bắt đầu đầu hành động đảy
        const isPushable = voisins.some(v => v.lig === lig && v.col === col); 
        // xác nhận lig,col trong para thuộc hàng xóm
        if (isPushable && cell) {
            if (this.canPush(lig, col, direction)) { 
                this.push(lig, col, direction);
                this.switchPlayer();               
                this.selectedCell = null;          
                this.tabVue.rmhighlight();         
                return true; 
            }
        }
        return false; 
    }
    ctrlMove(lig, col) {
    
        if (this.tableauModel.estVide(lig, col)) {
            this.movePion(this.selectedCell.lig, this.selectedCell.col, lig, col);
            this.switchPlayer();
            this.selectedCell = null;
            this.tabVue.rmhighlight();
            return true;
        }
        return false;
    }
    updateTurn() {
        this.turnIndicator.innerHTML = `
        <p>Turn: ${this.player === "elephant" ? "Elephant Player" : "Rhino Player"}</p>
        <p>Elephants reste: ${this.nbr_elephant}</p>
        <p>Rhinos reste: ${this.nbr_rhino}</p>
    `;
    }
    switchPlayer() {
        this.player = this.player ==="elephant"?"rhino":"elephant";
        this.updateTurn();
    }
    movePion(lig, col, destLig, destCol) {
        if (destLig < 1||destLig> 5||destCol<0||destCol>= this.tableauModel.cols) {
            alert("Aller vert zone!");
            return;}
        const pion = this.tableauModel.getCell(lig, col);
        if (pion) { 
            this.tableauModel.setCell(destLig, destCol, pion);
                this.tableauModel.setCell(lig, col, null);
            // update graphic
            const srcCell = this.tabVue.getCellElement(lig, col);
            const destCell = this.tabVue.getCellElement(destLig, destCol);
            if (srcCell) srcCell.innerHTML = ""; 
            if (destCell) {
                destCell.innerHTML = `<img src="${pion.imgsrc}" style="width: 100%; height: 100%; object-fit: contain; transform: rotate(${pion.angle}deg);">`;
            }
            // Tự động kích hoạt quân cờ tại vị trí mới
            this.activePion = pion;
            this.selectedCell = { lig: destLig, col: destCol };
        }
    }
    addKeyboardListeners() {
        document.addEventListener("keydown", (event) => {
            if (!this.activePion) return; 
            const { lig, col } = this.selectedCell || {};
            const pion = this.tableauModel.getCell(lig, col);
            if (!pion) {return; }
            if (pion.nom !== this.player) {
                return;
            }
            const directions = {ArrowUp: 0,ArrowRight: 90,ArrowDown: 180,ArrowLeft: 270};
            // console.log("Key pressed:", event.key);
            if (event.key in directions) {
                pion.rotate(event.key); 
                this.updatePionRotation(lig, col, pion.angle); 
                event.preventDefault(); 
                // Ngăn hành vi mặc định của phím (như cuộn trang)
            }
        });
    }
    updatePionRotation(lig, col, angle) {
        const cell = this.tabVue.getCellElement(lig, col);
        const img = cell.querySelector("img");
        if (img) {
            img.style.transform =`rotate(${angle}deg)`;
            
        }
    }
    findPositionFirstTurn() {
        const ligs = this.tableauModel.ligs;
        const cols = this.tableauModel.cols;
        const validPosition = [];
        for(let i=0;i<cols;i++){
            if (i!==2){ 
                validPosition.push({lig:1,col:i}); 
                validPosition.push({lig:5,col:i}); 
            }
        }
        for(let j =2;j<5;j++){
            validPosition.push({lig:j,col:0}); 
            validPosition.push({lig:j,col:4}); 
        } return validPosition;}
    estDanTab(lig, col) {
        return lig >= 1 && lig <= 5 && col >=-1 && col <= 5; }
    
    canPush(lig, col, direc) {
        const deltas = {0: [-1, 0],90: [0, 1],180: [1, 0],270: [0, -1]};
        const [dl, dc] = deltas[direc]; 
        const nextLig = lig +dl;
        const nextCol = col +dc;
        // Kiểm tra nếu ô phía trước có quân cờ
        const nextCell = this.tableauModel.getCell(nextLig, nextCol);
        return nextCell === null; 
        // Chỉ cho phép đẩy nếu có quân cờ
    }
    push(lig, col, direc) {
        const deltas = { 0:[-1, 0],90:[0, 1],180:[1, 0],270:[0, -1]};
        const [dl, dc] = deltas[direc];
        const nextLig = lig + dl;
        const nextCol = col + dc;

        const oldCell = this.tableauModel.getCell(this.selectedCell.lig,this.selectedCell.col);
        const cell = this.tableauModel.getCell(lig,col);
        const nextCell = this.tableauModel.getCell(nextLig, nextCol);

        const cellElement = this.tabVue.getCellElement(lig, col);
        const prevElement = this.tabVue.getCellElement(this.selectedCell.lig,this.selectedCell.col);
        const nextCellElement = this.tabVue.getCellElement(nextLig, nextCol);


        if(!this.estDanTab(nextLig,nextCol) && cell && cell.nom== "rock"){  
            this.tableauModel.setCell(this.selectedCell.lig,this.selectedCell.col,null);
            this.tableauModel.setCell(lig,col,oldCell);
            this.tableauModel.setCell(nextLig,nextCol,null);
            if(cellElement) 
            cellElement.innerHTML =`<img src="${oldCell.imgsrc}" style="width: 100%; height: 100%; object-fit: contain; transform: rotate(${oldCell.angle}deg);">`;
            if(prevElement)
            prevElement.innerHTML = "";
            if(nextCellElement) {     
            nextCellElement.innerHTML = "";
            }
            this.endGame();
        }
        if(!this.estDanTab(nextLig,nextCol)){
            this.tableauModel.setCell(lig,col,oldCell);
            this.tableauModel.setCell(this.selectedCell.lig,this.selectedCell.col,null);
            this.tableauModel.setCell(nextLig,nextCol,null);
            if(cellElement) cellElement.innerHTML =`<img src="${oldCell.imgsrc}" style="width: 100%; height: 100%; object-fit: contain; transform: rotate(${oldCell.angle}deg);">`;
            if(prevElement) prevElement.innerHTML = "";
            if(nextCellElement) { nextCellElement.innerHTML = "";}
            if (cell && cell.nom === "elephant") {
                this.nbr_elephant--;
            } else if (cell && cell.nom === "rhino") {
                this.nbr_rhino--;
            }
            this.updateTurn();
            return;
        }
        if (this.estDanTab(nextLig, nextCol)) {
            this.tableauModel.setCell(nextLig, nextCol,cell);
            this.tableauModel.setCell(this.selectedCell.lig,this.selectedCell.col,null);
            this.tableauModel.setCell(lig,col,oldCell);
            cellElement.innerHTML =  `<img src="${oldCell.imgsrc}" style="width: 100%; height: 100%; object-fit: contain; transform: rotate(${oldCell.angle}deg);">`;;
            nextCellElement.innerHTML = `<img src="${cell.imgsrc}" style="width: 100%; height: 100%; object-fit: contain; transform: rotate(${cell.angle}deg);">`;
            prevElement.innerHTML = "";       
        }    
    }
    endGame() {
        const cells = this.tabVue.tableau.querySelectorAll("div");
        cells.forEach(cell => cell.removeEventListener("click", this.ctrlCellClick.bind(this)));
        document.removeEventListener("keydown", this.addKeyboardListeners.bind(this));
        this.turnIndicator.textContent = `${this.player} wins!`;
        this.turnIndicator.style.backgroundColor = "#FFD700";
        this.turnIndicator.style.color = "#000";
        alert(`${this.player.toUpperCase()} wins the game!`);
    }

}
document.addEventListener("DOMContentLoaded",()=>{
    const gameCtrl = new Control();
    gameCtrl.init();
    const replay = document.getElementById("replay");
    replay.addEventListener("click", () => {
        gameCtrl.reinit();
    });
});

