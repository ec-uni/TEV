Typing Efficiency Visualizer

Instructions for Linux:
  Requirements:
  -Text editor
  -Python3 ( dependency )


# Quick Start ( the script works on the working directory [pwd] )
chmod +x install.sh
./install.sh

Then Open: 
http://127.0.0.1:8000


# Manual Setup
1. Clone the repo
git clone https://github.com/ec-uni/TEV  ; cd TEV ;

2. Set Virtual Enviroment  
python3 -m venv .env

3. Enter in the virtual enviroment
source .env/bin/activate

4. Install all the dependencies
pip install -r requirements.txt

5. Start your webserver ( just to be sure that works ) 
python3 -m gunicorn -w 4 app:app

6. Open your website on your localhost (Adjust the command below if you change app.py)
http://127.0.0.1:8000


