const Dashboard = () => {
    return (
        <div>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">Welcome to your Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Card 1</h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Some content here</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Card 2</h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Some content here</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Card 3</h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Some content here</p>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Card 4</h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Some content here</p>
                </div>
            </div>
        </div>
    )
}

export default Dashboard;
