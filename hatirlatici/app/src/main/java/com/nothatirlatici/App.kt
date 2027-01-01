package com.nothatirlatici

import android.app.Application

class App : Application() {
    override fun onCreate() {
        super.onCreate()
        Depo.baslat(this)
    }
}
