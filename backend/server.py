from flask import Flask, jsonify, request
from flask_cors import CORS
import pymysql
from pymysql.cursors import DictCursor
import json

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 数据库连接配置
db_config = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'root',
    'password': '123456',
    'database': 'smart_gantt'
}

# 建立数据库连接
def get_db_connection():
    try:
        connection = pymysql.connect(
            **db_config,
            cursorclass=DictCursor
        )
        return connection
    except pymysql.MySQLError as e:
        print(f"数据库连接失败: {e}")
        return None

# 创建数据库和表
def init_database():
    # 首先连接到MySQL服务器（不指定数据库）
    server_config = db_config.copy()
    if 'database' in server_config:
        del server_config['database']
    
    try:
        # 连接到服务器
        server_conn = pymysql.connect(**server_config)
        cursor = server_conn.cursor()
        
        # 创建数据库
        cursor.execute("CREATE DATABASE IF NOT EXISTS smart_gantt")
        print("数据库创建成功或已存在")
        
        # 切换到创建的数据库
        cursor.execute("USE smart_gantt")
        
        # 创建tasks表
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(50) NOT NULL,
                start_date DATE NOT NULL,
                end_date DATE NOT NULL,
                owner VARCHAR(20) NOT NULL,
                progress INT DEFAULT 0,
                pre_task_id JSON NULL,
                remark VARCHAR(200) NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        """)
        print("tasks表创建成功或已存在")
        
        # 创建backups表
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS backups (
                id INT AUTO_INCREMENT PRIMARY KEY,
                task_data JSON NOT NULL,
                backup_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                backup_name VARCHAR(100) NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        """)
        print("backups表创建成功或已存在")
        
        # 关闭连接
        cursor.close()
        server_conn.close()
        print("数据库初始化完成")
        return True
    except pymysql.MySQLError as e:
        print(f"数据库初始化失败: {e}")
        return False

# 初始化数据库
init_database()

# 任务相关路由

# 获取所有任务
@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    connection = get_db_connection()
    if not connection:
        return jsonify({"error": "数据库连接失败"}), 500
    
    try:
        cursor = connection.cursor()
        cursor.execute("SELECT * FROM tasks ORDER BY created_at")
        tasks = cursor.fetchall()
        
        # 转换pre_task_id为数组
        for task in tasks:
            if task['pre_task_id']:
                task['preTaskId'] = json.loads(task['pre_task_id'])
            else:
                task['preTaskId'] = None
            # 重命名数据库字段为前端使用的字段名
            task['start'] = task.pop('start_date').strftime('%Y-%m-%d')
            task['end'] = task.pop('end_date').strftime('%Y-%m-%d')
        
        cursor.close()
        connection.close()
        return jsonify(tasks)
    except pymysql.MySQLError as e:
        print(f"获取任务失败: {e}")
        return jsonify({"error": "获取任务失败"}), 500

# 创建新任务
@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.get_json()
    connection = get_db_connection()
    if not connection:
        return jsonify({"error": "数据库连接失败"}), 500
    
    try:
        cursor = connection.cursor()
        
        # 准备数据
        pre_task_id_json = json.dumps(data.get('preTaskId')) if data.get('preTaskId') else None
        
        # 执行插入
        cursor.execute("""
            INSERT INTO tasks (name, start_date, end_date, owner, progress, pre_task_id, remark)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, (
            data['name'],
            data['start'],
            data['end'],
            data['owner'],
            data.get('progress', 0),
            pre_task_id_json,
            data.get('remark', '')
        ))
        
        connection.commit()
        task_id = cursor.lastrowid
        
        cursor.close()
        connection.close()
        
        return jsonify({"success": True, "id": task_id}), 201
    except pymysql.MySQLError as e:
        print(f"创建任务失败: {e}")
        connection.rollback()
        return jsonify({"error": "创建任务失败"}), 500

# 更新任务
@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    data = request.get_json()
    connection = get_db_connection()
    if not connection:
        return jsonify({"error": "数据库连接失败"}), 500
    
    try:
        cursor = connection.cursor()
        
        # 准备数据
        pre_task_id_json = json.dumps(data.get('preTaskId')) if data.get('preTaskId') else None
        
        # 执行更新
        cursor.execute("""
            UPDATE tasks SET 
                name = %s, 
                start_date = %s, 
                end_date = %s, 
                owner = %s, 
                progress = %s, 
                pre_task_id = %s, 
                remark = %s
            WHERE id = %s
        """, (
            data['name'],
            data['start'],
            data['end'],
            data['owner'],
            data.get('progress', 0),
            pre_task_id_json,
            data.get('remark', ''),
            task_id
        ))
        
        connection.commit()
        
        cursor.close()
        connection.close()
        
        return jsonify({"success": True})
    except pymysql.MySQLError as e:
        print(f"更新任务失败: {e}")
        connection.rollback()
        return jsonify({"error": "更新任务失败"}), 500

# 删除任务
@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    connection = get_db_connection()
    if not connection:
        return jsonify({"error": "数据库连接失败"}), 500
    
    try:
        cursor = connection.cursor()
        cursor.execute("DELETE FROM tasks WHERE id = %s", (task_id,))
        connection.commit()
        
        cursor.close()
        connection.close()
        
        return jsonify({"success": True})
    except pymysql.MySQLError as e:
        print(f"删除任务失败: {e}")
        connection.rollback()
        return jsonify({"error": "删除任务失败"}), 500

# 备份相关路由

# 创建备份
@app.route('/api/backups', methods=['POST'])
def create_backup():
    data = request.get_json()
    connection = get_db_connection()
    if not connection:
        return jsonify({"error": "数据库连接失败"}), 500
    
    try:
        cursor = connection.cursor()
        
        # 执行插入
        cursor.execute("""
            INSERT INTO backups (task_data, backup_name)
            VALUES (%s, %s)
        """, (
            json.dumps(data['taskData']),
            data.get('backupName')
        ))
        
        connection.commit()
        backup_id = cursor.lastrowid
        
        cursor.close()
        connection.close()
        
        return jsonify({"success": True, "id": backup_id}), 201
    except pymysql.MySQLError as e:
        print(f"创建备份失败: {e}")
        connection.rollback()
        return jsonify({"error": "创建备份失败"}), 500

# 获取所有备份
@app.route('/api/backups', methods=['GET'])
def get_backups():
    connection = get_db_connection()
    if not connection:
        return jsonify({"error": "数据库连接失败"}), 500
    
    try:
        cursor = connection.cursor()
        cursor.execute("SELECT * FROM backups ORDER BY backup_time DESC")
        backups = cursor.fetchall()
        
        cursor.close()
        connection.close()
        return jsonify(backups)
    except pymysql.MySQLError as e:
        print(f"获取备份失败: {e}")
        return jsonify({"error": "获取备份失败"}), 500

# 从备份恢复
@app.route('/api/backups/<int:backup_id>/restore', methods=['POST'])
def restore_from_backup(backup_id):
    connection = get_db_connection()
    if not connection:
        return jsonify({"error": "数据库连接失败"}), 500
    
    try:
        cursor = connection.cursor()
        
        # 获取备份数据
        cursor.execute("SELECT task_data FROM backups WHERE id = %s", (backup_id,))
        backup = cursor.fetchone()
        
        if not backup:
            return jsonify({"error": "备份不存在"}), 404
        
        # 清空当前tasks表
        cursor.execute("DELETE FROM tasks")
        
        # 恢复任务数据
        task_data = json.loads(backup['task_data'])
        for task in task_data:
            pre_task_id_json = json.dumps(task.get('preTaskId')) if task.get('preTaskId') else None
            cursor.execute("""
                INSERT INTO tasks (name, start_date, end_date, owner, progress, pre_task_id, remark)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (
                task['name'],
                task['start'],
                task['end'],
                task['owner'],
                task.get('progress', 0),
                pre_task_id_json,
                task.get('remark', '')
            ))
        
        connection.commit()
        
        cursor.close()
        connection.close()
        
        return jsonify({"success": True})
    except pymysql.MySQLError as e:
        print(f"恢复备份失败: {e}")
        connection.rollback()
        return jsonify({"error": "恢复备份失败"}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
